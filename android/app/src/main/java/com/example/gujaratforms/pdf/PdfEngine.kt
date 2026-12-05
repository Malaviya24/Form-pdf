package com.example.gujaratforms.pdf

import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import android.graphics.pdf.PdfRenderer
import android.media.ExifInterface
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.CancellationSignal
import android.os.Environment
import android.os.ParcelFileDescriptor
import android.print.PageRange
import android.print.PrintAttributes
import android.print.PrintDocumentAdapter
import android.print.PrintDocumentInfo
import android.print.PrintManager
import android.provider.MediaStore
import android.text.Layout
import android.text.StaticLayout
import android.text.TextPaint
import androidx.core.content.FileProvider
import com.example.gujaratforms.data.AppLanguage
import com.example.gujaratforms.data.FormItem
import com.example.gujaratforms.data.bi
import com.google.zxing.BarcodeFormat
import com.google.zxing.MultiFormatWriter
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream

object PdfEngine {

    data class PageSpec(val srcIndex: Int, val rotateDegrees: Int = 0)

    data class FamilyMember(
        val name: String,
        val relation: String,
        val age: String = "",
        val isAlive: Boolean = true
    )

    private const val PAGE_W = 1654 // ~200 DPI A4 width for crisp print output
    private const val PAGE_H = 2339 // ~200 DPI A4 height for crisp print output

    fun generateFilledPdf(
        context: Context,
        form: FormItem,
        values: Map<String, String>,
        lang: AppLanguage,
        blankPdfFile: File?
    ): File {
        val outDir = File(context.filesDir, "generated_pdfs").apply { mkdirs() }
        val outFile = File(outDir, "filled_${form.slug}_${System.currentTimeMillis()}.pdf")

        return if (form.renderMode == "flow_template") {
            generateFlowTemplatePdf(form, values, lang, outFile)
        } else if (blankPdfFile != null && blankPdfFile.exists()) {
            generateOverlayPdf(form, values, blankPdfFile, outFile)
        } else {
            generateOfflineStructuredFormPdf(form, values, lang, outFile)
        }
    }

    private fun generateOverlayPdf(
        form: FormItem,
        values: Map<String, String>,
        blankPdfFile: File,
        outFile: File
    ): File {
        val doc = PdfDocument()
        val pfd = ParcelFileDescriptor.open(blankPdfFile, ParcelFileDescriptor.MODE_READ_ONLY)
        pfd.use { fd ->
            PdfRenderer(fd).use { renderer ->
                for (pageIndex in 0 until renderer.pageCount) {
                    renderer.openPage(pageIndex).use { srcPage ->
                        val srcW = srcPage.width.coerceAtLeast(1)
                        val srcH = srcPage.height.coerceAtLeast(1)
                        val renderScale = 2200f / maxOf(srcW, srcH).toFloat()
                        val bmpW = (srcW * renderScale).toInt().coerceAtLeast(800)
                        val bmpH = (srcH * renderScale).toInt().coerceAtLeast(800)

                        val bmp = Bitmap.createBitmap(bmpW, bmpH, Bitmap.Config.ARGB_8888)
                        bmp.eraseColor(Color.WHITE)
                        srcPage.render(bmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_PRINT)

                        val canvas = Canvas(bmp)
                        val ptToPxScale = minOf(bmpW, bmpH).toFloat() / 595f
                        for (fld in form.fields) {
                            val valStr = values[fld.fieldKey].orEmpty()
                            if (valStr.isBlank()) continue

                            val placements = listOf(fld.placement) + fld.placement.extraPlacements
                            for (p in placements) {
                                if (p.page != pageIndex) continue
                                val x = p.xPct * bmpW
                                val y = p.yPct * bmpH
                                val w = (p.wPct * bmpW).coerceAtLeast(36f)
                                val h = (p.hPct * bmpH).coerceAtLeast(22f)

                                when (fld.fieldType) {
                                    "photo", "signature" -> {
                                        decodeBitmapPath(valStr)?.let { imgBmp ->
                                            val dst = fitInsideRect(imgBmp.width, imgBmp.height, RectF(x, y, x + w, y + h))
                                            canvas.drawBitmap(imgBmp, null, dst, Paint(Paint.FILTER_BITMAP_FLAG))
                                            imgBmp.recycle()
                                        }
                                    }
                                    "checkbox" -> {
                                        if (valStr.equals("true", ignoreCase = true) || valStr == "1") {
                                            val tickPx = (minOf(w, h) * 0.78f).coerceIn(26f, 44f)
                                            drawTextInBox(canvas, "✓", x, y, w, h, tickPx, centerAlign = true)
                                        }
                                    }
                                    else -> {
                                        val pxSize = p.fontSizePt * ptToPxScale
                                        drawTextInBox(canvas, valStr, x, y, w, h, pxSize)
                                    }
                                }
                            }
                        }

                        val pageInfo = PdfDocument.PageInfo.Builder(bmpW, bmpH, pageIndex + 1).create()
                        val outPage = doc.startPage(pageInfo)
                        outPage.canvas.drawBitmap(bmp, 0f, 0f, null)
                        doc.finishPage(outPage)
                        bmp.recycle()
                    }
                }
            }
        }
        FileOutputStream(outFile).use { doc.writeTo(it) }
        doc.close()
        return outFile
    }

    private fun generateOfflineStructuredFormPdf(
        form: FormItem,
        values: Map<String, String>,
        lang: AppLanguage,
        outFile: File
    ): File {
        val doc = PdfDocument()
        val pageW = 595
        val pageH = 842
        var pageNum = 1
        var page = doc.startPage(PdfDocument.PageInfo.Builder(pageW, pageH, pageNum).create())
        var canvas = page.canvas

        val headerPaint = Paint().apply { color = Color.parseColor("#0F4EA3") }
        canvas.drawRect(24f, 24f, (pageW - 24).toFloat(), 88f, headerPaint)

        val titlePaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            textSize = 15f
            typeface = Typeface.DEFAULT_BOLD
        }
        val titleLayout = StaticLayout.Builder
            .obtain(bi(form.titleEn, form.titleGu, lang), 0, bi(form.titleEn, form.titleGu, lang).length, titlePaint, pageW - 72)
            .build()
        canvas.save()
        canvas.translate(36f, 36f)
        titleLayout.draw(canvas)
        canvas.restore()

        val labelPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#334155")
            textSize = 10f
            typeface = Typeface.DEFAULT_BOLD
        }
        val valuePaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.BLACK
            textSize = 11f
        }
        val linePaint = Paint().apply {
            color = Color.parseColor("#CBD5E1")
            strokeWidth = 1f
        }

        var y = 110f
        for (fld in form.fields) {
            if (fld.fieldType in listOf("photo", "signature")) continue
            val label = bi(fld.labelEn, fld.labelGu, lang)
            val answer = values[fld.fieldKey]?.ifBlank { "-" } ?: "-"

            val valLayout = StaticLayout.Builder
                .obtain(answer, 0, answer.length, valuePaint, pageW - 210)
                .build()
            val rowH = maxOf(28f, valLayout.height + 12f)

            if (y + rowH > pageH - 110f) {
                doc.finishPage(page)
                pageNum++
                page = doc.startPage(PdfDocument.PageInfo.Builder(pageW, pageH, pageNum).create())
                canvas = page.canvas
                y = 40f
            }

            canvas.drawText(label, 32f, y + 14f, labelPaint)
            canvas.save()
            canvas.translate(185f, y + 3f)
            valLayout.draw(canvas)
            canvas.restore()
            canvas.drawLine(32f, y + rowH, (pageW - 32).toFloat(), y + rowH, linePaint)
            y += rowH + 6f
        }

        // Photo & signature if provided
        val photoPath = values["applicant_photo"].orEmpty()
        val sigPath = values["applicant_signature"].orEmpty()
        if (photoPath.isNotBlank()) {
            decodeBitmapPath(photoPath)?.let { bmp ->
                val dst = fitInsideRect(bmp.width, bmp.height, RectF(36f, pageH - 135f, 116f, pageH - 40f))
                canvas.drawBitmap(bmp, null, dst, Paint(Paint.FILTER_BITMAP_FLAG))
                bmp.recycle()
            }
        }
        if (sigPath.isNotBlank()) {
            decodeBitmapPath(sigPath)?.let { bmp ->
                val dst = fitInsideRect(bmp.width, bmp.height, RectF(390f, pageH - 110f, 555f, pageH - 45f))
                canvas.drawBitmap(bmp, null, dst, Paint(Paint.FILTER_BITMAP_FLAG))
                bmp.recycle()
            }
        }

        doc.finishPage(page)
        FileOutputStream(outFile).use { doc.writeTo(it) }
        doc.close()
        return outFile
    }

    private fun generateFlowTemplatePdf(
        form: FormItem,
        values: Map<String, String>,
        lang: AppLanguage,
        outFile: File
    ): File {
        val rawTemplate = if (lang == AppLanguage.GU && form.flowTemplateGu.isNotBlank()) {
            form.flowTemplateGu
        } else {
            form.flowTemplateEn.ifBlank { form.flowTemplateGu }
        }
        val rendered = FormLogic.renderFlowTemplate(rawTemplate, values)
        val doc = PdfDocument()
        val pageW = 595
        val pageH = 842
        val margin = 44f
        val contentW = (pageW - margin * 2).toInt()

        val textPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.BLACK
            textSize = 12f
        }
        val layout = StaticLayout.Builder
            .obtain(rendered, 0, rendered.length, textPaint, contentW)
            .setAlignment(Layout.Alignment.ALIGN_NORMAL)
            .setLineSpacing(4f, 1.15f)
            .build()

        var lineIdx = 0
        var pageNum = 1
        while (lineIdx < layout.lineCount) {
            val page = doc.startPage(PdfDocument.PageInfo.Builder(pageW, pageH, pageNum).create())
            val c = page.canvas
            val border = Paint().apply {
                style = Paint.Style.STROKE
                strokeWidth = 1f
                color = Color.parseColor("#CBD5E1")
            }
            c.drawRect(24f, 24f, (pageW - 24).toFloat(), (pageH - 24).toFloat(), border)

            var y = margin
            while (lineIdx < layout.lineCount) {
                val lineTop = layout.getLineTop(lineIdx)
                val lineBottom = layout.getLineBottom(lineIdx)
                val lineH = (lineBottom - lineTop).toFloat()
                if (y + lineH > pageH - 110f && y > margin) break
                val start = layout.getLineStart(lineIdx)
                val end = layout.getLineEnd(lineIdx)
                val lineText = rendered.substring(start, end).trimEnd('\n')
                c.drawText(lineText, margin, y - layout.getLineAscent(lineIdx), textPaint)
                y += lineH
                lineIdx++
            }

            if (lineIdx >= layout.lineCount) {
                val sigPath = values["applicant_signature"].orEmpty()
                if (sigPath.isNotBlank()) {
                    decodeBitmapPath(sigPath)?.let { bmp ->
                        val dst = fitInsideRect(bmp.width, bmp.height, RectF(375f, pageH - 115f, 545f, pageH - 55f))
                        c.drawBitmap(bmp, null, dst, Paint(Paint.FILTER_BITMAP_FLAG))
                        bmp.recycle()
                    }
                }
                c.drawText("Signature / સહી", 420f, (pageH - 40).toFloat(), TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
                    color = Color.DKGRAY
                    textSize = 9.5f
                })
            }

            doc.finishPage(page)
            pageNum++
        }

        FileOutputStream(outFile).use { doc.writeTo(it) }
        doc.close()
        return outFile
    }

    private fun drawTextInBox(
        canvas: Canvas,
        text: String,
        x: Float,
        y: Float,
        w: Float,
        h: Float,
        textSizePx: Float,
        centerAlign: Boolean = false
    ) {
        val availW = (w - 8f).toInt().coerceAtLeast(24)
        var size = textSizePx.coerceIn(22f, 48f)
        val paint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#0F172A")
            textSize = size
        }
        val alignment = if (centerAlign) Layout.Alignment.ALIGN_CENTER else Layout.Alignment.ALIGN_NORMAL
        var layout = StaticLayout.Builder
            .obtain(text, 0, text.length, paint, availW)
            .setAlignment(alignment)
            .setIncludePad(false)
            .build()

        while (size > 16f && (layout.height > h + 4f || (layout.lineCount == 1 && layout.getLineWidth(0) > availW))) {
            size -= 2f
            paint.textSize = size
            layout = StaticLayout.Builder
                .obtain(text, 0, text.length, paint, availW)
                .setAlignment(alignment)
                .setIncludePad(false)
                .build()
        }

        val padY = if (layout.lineCount <= 1 && h <= size * 2.1f) {
            ((h - layout.height) * 0.50f).coerceIn(0f, 10f)
        } else {
            // Multi-line or tall answer boxes: keep line 1 aligned with left-side question & colon
            2f
        }
        canvas.save()
        canvas.clipRect(x, y - 2f, x + w, y + h + 8f)
        canvas.translate(x + 4f, y + padY)
        layout.draw(canvas)
        canvas.restore()
    }

    private fun decodeBitmapPath(pathOrUri: String): Bitmap? {
        return runCatching {
            val f = File(pathOrUri)
            if (f.exists()) BitmapFactory.decodeFile(f.absolutePath) else null
        }.getOrNull()
    }

    private fun fitInsideRect(srcW: Int, srcH: Int, dst: RectF): RectF {
        if (srcW <= 0 || srcH <= 0) return dst
        val scale = minOf(dst.width() / srcW, dst.height() / srcH)
        val w = srcW * scale
        val h = srcH * scale
        val left = dst.left + (dst.width() - w) / 2f
        val top = dst.top + (dst.height() - h) / 2f
        return RectF(left, top, left + w, top + h)
    }

    fun renderPdfPagesForPreview(file: File): List<Bitmap> {
        val pages = mutableListOf<Bitmap>()
        ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY).use { pfd ->
            PdfRenderer(pfd).use { renderer ->
                for (i in 0 until renderer.pageCount) {
                    renderer.openPage(i).use { page ->
                        val scale = 2
                        val w = (page.width * scale).coerceAtMost(1400)
                        val h = (page.height * scale).coerceAtMost(2000)
                        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
                        bmp.eraseColor(Color.WHITE)
                        page.render(bmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                        pages.add(bmp)
                    }
                }
            }
        }
        return pages
    }

    // --- Tool Utilities ---

    fun getPdfInfo(context: Context, uri: Uri): Pair<Int, Long> {
        val bytes = context.contentResolver.openAssetFileDescriptor(uri, "r")?.use { it.length }?.coerceAtLeast(0L) ?: 0L
        var pages = 0
        context.contentResolver.openFileDescriptor(uri, "r")?.use { pfd ->
            PdfRenderer(pfd).use { pages = it.pageCount }
        }
        return pages to bytes
    }

    fun renderPdfThumbnails(context: Context, uri: Uri, maxThumbDim: Int = 240): List<Bitmap> {
        val list = mutableListOf<Bitmap>()
        context.contentResolver.openFileDescriptor(uri, "r")?.use { pfd ->
            PdfRenderer(pfd).use { renderer ->
                for (i in 0 until renderer.pageCount) {
                    renderer.openPage(i).use { src ->
                        val ratio = src.width.toFloat().coerceAtLeast(1f) / src.height.toFloat().coerceAtLeast(1f)
                        val (w, h) = if (ratio >= 1f) {
                            maxThumbDim to (maxThumbDim / ratio).toInt().coerceAtLeast(60)
                        } else {
                            (maxThumbDim * ratio).toInt().coerceAtLeast(60) to maxThumbDim
                        }
                        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
                        bmp.eraseColor(Color.WHITE)
                        src.render(bmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                        list.add(bmp)
                    }
                }
            }
        }
        return list
    }

    fun imagesToPdf(context: Context, uris: List<Uri>, outFile: File): File {
        val doc = PdfDocument()
        val pageW = 1240
        val pageH = 1754
        uris.forEachIndexed { idx, uri ->
            val bmp = decodeBitmapFromUri(context, uri, 1800) ?: return@forEachIndexed
            val (pw, ph) = if (bmp.width > bmp.height) pageH to pageW else pageW to pageH
            val page = doc.startPage(PdfDocument.PageInfo.Builder(pw, ph, idx + 1).create())
            page.canvas.drawColor(Color.WHITE)
            val dst = fitInsideRect(bmp.width, bmp.height, RectF(36f, 36f, (pw - 36).toFloat(), (ph - 36).toFloat()))
            page.canvas.drawBitmap(bmp, null, dst, Paint(Paint.FILTER_BITMAP_FLAG))
            doc.finishPage(page)
            bmp.recycle()
        }
        outFile.parentFile?.mkdirs()
        FileOutputStream(outFile).use { doc.writeTo(it) }
        doc.close()
        return outFile
    }

    fun mergePdfs(context: Context, uris: List<Uri>, outFile: File): File {
        val doc = PdfDocument()
        var pageCounter = 1
        for (uri in uris) {
            context.contentResolver.openFileDescriptor(uri, "r")?.use { pfd ->
                PdfRenderer(pfd).use { renderer ->
                    for (i in 0 until renderer.pageCount) {
                        renderer.openPage(i).use { src ->
                            val isLand = src.width > src.height
                            val pw = if (isLand) PAGE_H else PAGE_W
                            val ph = if (isLand) PAGE_W else PAGE_H
                            val bmp = Bitmap.createBitmap(pw, ph, Bitmap.Config.ARGB_8888)
                            bmp.eraseColor(Color.WHITE)
                            src.render(bmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_PRINT)
                            val page = doc.startPage(PdfDocument.PageInfo.Builder(pw, ph, pageCounter++).create())
                            page.canvas.drawBitmap(bmp, 0f, 0f, null)
                            doc.finishPage(page)
                            bmp.recycle()
                        }
                    }
                }
            }
        }
        outFile.parentFile?.mkdirs()
        FileOutputStream(outFile).use { doc.writeTo(it) }
        doc.close()
        return outFile
    }

    fun transformPdf(
        context: Context,
        pdfUri: Uri,
        outFile: File,
        keepIndicesZeroBased: List<Int>? = null,
        pageSpecs: List<PageSpec>? = null,
        rotateDegrees: Float = 0f,
        watermarkText: String = "",
        tiledWatermark: Boolean = false,
        headerText: String = "",
        footerText: String = "",
        showPageNumbers: Boolean = true,
        scaleFactor: Float = 1.0f,
        useRgb565: Boolean = false
    ): File {
        val doc = PdfDocument()
        val cfg = if (useRgb565) Bitmap.Config.RGB_565 else Bitmap.Config.ARGB_8888
        context.contentResolver.openFileDescriptor(pdfUri, "r")?.use { pfd ->
            PdfRenderer(pfd).use { renderer ->
                val specs = pageSpecs?.filter { it.srcIndex in 0 until renderer.pageCount }
                    ?: (keepIndicesZeroBased?.filter { it in 0 until renderer.pageCount }
                        ?: (0 until renderer.pageCount).toList()).map { PageSpec(it, rotateDegrees.toInt()) }

                specs.forEachIndexed { outIdx, spec ->
                    renderer.openPage(spec.srcIndex).use { src ->
                        val rot = ((spec.rotateDegrees % 360) + 360) % 360
                        val srcRotatedLand = (src.width > src.height) xor (rot == 90 || rot == 270)
                        val baseW = if (srcRotatedLand) PAGE_H else PAGE_W
                        val baseH = if (srcRotatedLand) PAGE_W else PAGE_H
                        val w = (baseW * scaleFactor).toInt().coerceAtLeast(480)
                        val h = (baseH * scaleFactor).toInt().coerceAtLeast(480)

                        // Render upright first, then rotate cleanly around canvas center
                        val rawW = if (rot == 90 || rot == 270) h else w
                        val rawH = if (rot == 90 || rot == 270) w else h
                        val rawBmp = Bitmap.createBitmap(rawW, rawH, cfg)
                        rawBmp.eraseColor(Color.WHITE)
                        src.render(rawBmp, null, null, PdfRenderer.Page.RENDER_MODE_FOR_PRINT)

                        val bmp = if (rot != 0) {
                            val m = Matrix().apply { postRotate(rot.toFloat()) }
                            val rotated = Bitmap.createBitmap(rawBmp, 0, 0, rawBmp.width, rawBmp.height, m, true)
                            rawBmp.recycle()
                            rotated
                        } else {
                            rawBmp
                        }

                        val canvas = Canvas(bmp)
                        val cw = bmp.width
                        val ch = bmp.height
                        if (watermarkText.isNotBlank()) {
                            val wmPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                                color = Color.argb(65, 15, 78, 163)
                                textSize = (if (tiledWatermark) 38f else 54f) * scaleFactor
                                typeface = Typeface.DEFAULT_BOLD
                                textAlign = Paint.Align.CENTER
                            }
                            if (tiledWatermark) {
                                for (row in 1..3) {
                                    for (col in 1..2) {
                                        val px = cw * col / 3f
                                        val py = ch * row / 4f
                                        canvas.save()
                                        canvas.rotate(-32f, px, py)
                                        canvas.drawText(watermarkText, px, py, wmPaint)
                                        canvas.restore()
                                    }
                                }
                            } else {
                                canvas.save()
                                canvas.rotate(-35f, cw / 2f, ch / 2f)
                                canvas.drawText(watermarkText, cw / 2f, ch / 2f, wmPaint)
                                canvas.restore()
                            }
                        }
                        if (headerText.isNotBlank()) {
                            val hp = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                                color = Color.DKGRAY
                                textSize = 22f * scaleFactor
                                typeface = Typeface.DEFAULT_BOLD
                            }
                            canvas.drawText(headerText, 36f * scaleFactor, 34f * scaleFactor, hp)
                        }
                        if (footerText.isNotBlank() || showPageNumbers) {
                            val fp = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                                color = Color.DKGRAY
                                textSize = 20f * scaleFactor
                            }
                            val fLabel = when {
                                footerText.isNotBlank() && showPageNumbers -> "$footerText  •  Page ${outIdx + 1}"
                                footerText.isNotBlank() -> footerText
                                else -> "Page ${outIdx + 1}"
                            }
                            canvas.drawText(fLabel, 36f * scaleFactor, ch - 24f * scaleFactor, fp)
                        }

                        val page = doc.startPage(PdfDocument.PageInfo.Builder(cw, ch, outIdx + 1).create())
                        page.canvas.drawBitmap(bmp, 0f, 0f, null)
                        doc.finishPage(page)
                        bmp.recycle()
                    }
                }
            }
        }
        outFile.parentFile?.mkdirs()
        FileOutputStream(outFile).use { doc.writeTo(it) }
        doc.close()
        return outFile
    }

    fun compressImageToTargetKb(context: Context, uri: Uri, targetKb: Int, outFile: File): File {
        val orig = decodeBitmapFromUri(context, uri, 1800) ?: error("Unable to read image")
        var working = orig
        val limitBytes = targetKb.coerceAtLeast(5) * 1024
        val baos = ByteArrayOutputStream()

        // Try quality reduction first, then downscale dimensions if still over targetKb
        var round = 0
        while (round < 5) {
            var quality = 92
            while (quality >= 20) {
                baos.reset()
                working.compress(Bitmap.CompressFormat.JPEG, quality, baos)
                if (baos.size() <= limitBytes) break
                quality -= 8
            }
            if (baos.size() <= limitBytes || working.width <= 160 || working.height <= 160) break
            val nextW = (working.width * 0.78f).toInt().coerceAtLeast(120)
            val nextH = (working.height * 0.78f).toInt().coerceAtLeast(120)
            val scaled = Bitmap.createScaledBitmap(working, nextW, nextH, true)
            if (working !== orig) working.recycle()
            working = scaled
            round++
        }

        outFile.parentFile?.mkdirs()
        outFile.writeBytes(baos.toByteArray())
        if (working !== orig) working.recycle()
        orig.recycle()
        return outFile
    }

    fun createPassportPhoto(
        context: Context,
        uri: Uri,
        asPdfSheet: Boolean,
        outFile: File,
        copyCount: Int = 8,
        addBorder: Boolean = true
    ): File {
        val orig = decodeBitmapFromUri(context, uri, 1800) ?: error("Unable to read photo")
        val targetW = 413
        val targetH = 531
        val targetRatio = targetW.toFloat() / targetH
        val srcRatio = orig.width.toFloat() / orig.height
        val cropRect = if (srcRatio > targetRatio) {
            val cw = (orig.height * targetRatio).toInt()
            val left = (orig.width - cw) / 2
            Rect(left, 0, left + cw, orig.height)
        } else {
            val ch = (orig.width / targetRatio).toInt()
            val top = (orig.height - ch) / 2
            Rect(0, top, orig.width, top + ch)
        }
        val passport = Bitmap.createBitmap(targetW, targetH, Bitmap.Config.ARGB_8888)
        val pCanvas = Canvas(passport)
        pCanvas.drawBitmap(orig, cropRect, Rect(0, 0, targetW, targetH), Paint(Paint.FILTER_BITMAP_FLAG))
        if (addBorder) {
            pCanvas.drawRect(
                1f, 1f, (targetW - 1).toFloat(), (targetH - 1).toFloat(),
                Paint().apply {
                    style = Paint.Style.STROKE
                    strokeWidth = 3f
                    color = Color.parseColor("#334155")
                }
            )
        }
        orig.recycle()

        outFile.parentFile?.mkdirs()
        if (!asPdfSheet) {
            FileOutputStream(outFile).use { passport.compress(Bitmap.CompressFormat.JPEG, 94, it) }
        } else {
            val doc = PdfDocument()
            val page = doc.startPage(PdfDocument.PageInfo.Builder(1240, 1754, 1).create())
            page.canvas.drawColor(Color.WHITE)
            val cols = 3
            val cellW = 290f
            val cellH = 372f
            val gapX = 65f
            val gapY = 45f
            val startX = (1240f - (cols * cellW + (cols - 1) * gapX)) / 2f
            val startY = 80f
            val total = copyCount.coerceIn(1, 12)
            for (idx in 0 until total) {
                val r = idx / cols
                val c = idx % cols
                val left = startX + c * (cellW + gapX)
                val top = startY + r * (cellH + gapY)
                page.canvas.drawBitmap(passport, null, RectF(left, top, left + cellW, top + cellH), null)
            }
            doc.finishPage(page)
            FileOutputStream(outFile).use { doc.writeTo(it) }
            doc.close()
        }
        passport.recycle()
        return outFile
    }

    fun resizeImageExact(
        context: Context,
        uri: Uri,
        widthPx: Int,
        heightPx: Int,
        targetKb: Int,
        outFile: File
    ): File {
        val orig = decodeBitmapFromUri(context, uri, 1800) ?: error("Unable to read image")
        val scaled = Bitmap.createScaledBitmap(orig, widthPx.coerceIn(50, 2000), heightPx.coerceIn(30, 2000), true)
        orig.recycle()
        var quality = 94
        val baos = ByteArrayOutputStream()
        do {
            baos.reset()
            scaled.compress(Bitmap.CompressFormat.JPEG, quality, baos)
            quality -= 6
        } while (baos.size() > targetKb.coerceAtLeast(5) * 1024 && quality >= 10)
        outFile.parentFile?.mkdirs()
        outFile.writeBytes(baos.toByteArray())
        scaled.recycle()
        return outFile
    }

    fun addTextToImage(
        context: Context,
        uri: Uri,
        caption: String,
        outFile: File,
        atTop: Boolean = false
    ): File {
        val orig = decodeBitmapFromUri(context, uri, 1800) ?: error("Unable to read image")
        val out = orig.copy(Bitmap.Config.ARGB_8888, true)
        orig.recycle()
        val canvas = Canvas(out)
        val bannerH = (out.height * 0.14f).coerceAtLeast(80f)
        val topY = if (atTop) 0f else out.height - bannerH
        canvas.drawRect(
            0f,
            topY,
            out.width.toFloat(),
            topY + bannerH,
            Paint().apply { color = Color.argb(215, 255, 255, 255) }
        )
        val tp = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.BLACK
            textSize = (out.width * 0.036f).coerceIn(20f, 52f)
            typeface = Typeface.DEFAULT_BOLD
        }
        val layout = StaticLayout.Builder.obtain(caption, 0, caption.length, tp, (out.width - 32).coerceAtLeast(40))
            .setAlignment(Layout.Alignment.ALIGN_CENTER)
            .build()
        canvas.save()
        canvas.translate(16f, topY + ((bannerH - layout.height) / 2f).coerceAtLeast(8f))
        layout.draw(canvas)
        canvas.restore()

        outFile.parentFile?.mkdirs()
        FileOutputStream(outFile).use { out.compress(Bitmap.CompressFormat.JPEG, 92, it) }
        out.recycle()
        return outFile
    }

    fun watermarkImage(
        context: Context,
        uri: Uri,
        watermarkText: String,
        tiled: Boolean,
        outFile: File
    ): File {
        val orig = decodeBitmapFromUri(context, uri, 1800) ?: error("Unable to read image")
        val out = orig.copy(Bitmap.Config.ARGB_8888, true)
        orig.recycle()
        val canvas = Canvas(out)
        val w = out.width.toFloat()
        val h = out.height.toFloat()
        val wmPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(110, 15, 78, 163)
            textSize = (w * if (tiled) 0.045f else 0.07f).coerceIn(22f, 96f)
            typeface = Typeface.DEFAULT_BOLD
            textAlign = Paint.Align.CENTER
        }
        if (tiled) {
            for (r in 1..3) {
                for (c in 1..2) {
                    val px = w * c / 3f
                    val py = h * r / 4f
                    canvas.save()
                    canvas.rotate(-30f, px, py)
                    canvas.drawText(watermarkText, px, py, wmPaint)
                    canvas.restore()
                }
            }
        } else {
            canvas.save()
            canvas.rotate(-30f, w / 2f, h / 2f)
            canvas.drawText(watermarkText, w / 2f, h / 2f, wmPaint)
            canvas.restore()
        }
        outFile.parentFile?.mkdirs()
        FileOutputStream(outFile).use { out.compress(Bitmap.CompressFormat.JPEG, 92, it) }
        out.recycle()
        return outFile
    }

    fun generateQrBitmap(content: String, sizePx: Int = 600): Bitmap {
        val matrix = MultiFormatWriter().encode(content.ifBlank { "https://example.com" }, BarcodeFormat.QR_CODE, sizePx, sizePx)
        val bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888)
        for (x in 0 until sizePx) {
            for (y in 0 until sizePx) {
                bmp.setPixel(x, y, if (matrix[x, y]) Color.BLACK else Color.WHITE)
            }
        }
        return bmp
    }

    fun generateFamilyTreePdf(
        headName: String,
        villageTaluka: String,
        members: List<FamilyMember>,
        outFile: File
    ): File {
        val doc = PdfDocument()
        val pageW = 595
        val pageH = 842
        var pageNum = 1
        var page = doc.startPage(PdfDocument.PageInfo.Builder(pageW, pageH, pageNum).create())
        var c = page.canvas

        val border = Paint().apply {
            style = Paint.Style.STROKE
            color = Color.parseColor("#0F4EA3")
            strokeWidth = 2f
        }
        val tpTitle = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#0F4EA3")
            textSize = 18f
            typeface = Typeface.DEFAULT_BOLD
        }
        val tpSub = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.DKGRAY
            textSize = 11f
        }
        val tpNode = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.BLACK
            textSize = 11.5f
        }
        val boxPaint = Paint().apply {
            style = Paint.Style.STROKE
            color = Color.parseColor("#64748B")
            strokeWidth = 1f
        }
        val headFill = Paint().apply {
            color = Color.parseColor("#EFF6FF")
        }

        fun drawFrame() {
            c.drawColor(Color.WHITE)
            c.drawRect(24f, 24f, 571f, 818f, border)
            c.drawText("PEDHINAMU / FAMILY TREE (પેઢીનામું)", 40f, 56f, tpTitle)
            if (villageTaluka.isNotBlank()) {
                c.drawText(villageTaluka, 40f, 74f, tpSub)
            }
        }

        drawFrame()
        var y = if (villageTaluka.isNotBlank()) 92f else 80f

        // Head node
        c.drawRoundRect(40f, y, 555f, y + 40f, 6f, 6f, headFill)
        c.drawRoundRect(40f, y, 555f, y + 40f, 6f, 6f, border)
        c.drawText("1. Head of Family / મૂળ ખાતેદાર: ${headName.ifBlank { "-" }}", 52f, y + 25f, tpNode)
        y += 52f

        members.forEachIndexed { idx, m ->
            if (y > 765f) {
                doc.finishPage(page)
                pageNum++
                page = doc.startPage(PdfDocument.PageInfo.Builder(pageW, pageH, pageNum).create())
                c = page.canvas
                drawFrame()
                y = 92f
            }
            val isGrand = m.relation.contains("Grand", ignoreCase = true) || m.relation.contains("પૌત્ર")
            val indent = if (isGrand) 52f else 26f
            c.drawRoundRect(40f + indent, y, 555f, y + 38f, 6f, 6f, boxPaint)
            c.drawLine(40f + indent - 14f, y - 12f, 40f + indent - 14f, y + 19f, boxPaint)
            c.drawLine(40f + indent - 14f, y + 19f, 40f + indent, y + 19f, boxPaint)
            val status = if (m.isAlive) "Living / હયાત" else "Deceased / અવસાન"
            val ageTxt = if (m.age.isNotBlank()) " • Age: ${m.age}" else ""
            c.drawText("${idx + 2}. ${m.name} (${m.relation}$ageTxt • $status)", 52f + indent, y + 23f, tpNode)
            y += 48f
        }

        doc.finishPage(page)
        outFile.parentFile?.mkdirs()
        FileOutputStream(outFile).use { doc.writeTo(it) }
        doc.close()
        return outFile
    }

    private fun decodeBitmapFromUri(context: Context, uri: Uri, maxDim: Int = 1800): Bitmap? {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        context.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, bounds) }
        if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return null

        var sample = 1
        while (bounds.outWidth / sample > maxDim || bounds.outHeight / sample > maxDim) {
            sample *= 2
        }
        val opts = BitmapFactory.Options().apply { inSampleSize = sample }
        val raw = context.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, opts) }
            ?: return null

        val rotDeg = runCatching {
            context.contentResolver.openInputStream(uri)?.use { stream ->
                when (ExifInterface(stream).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL)) {
                    ExifInterface.ORIENTATION_ROTATE_90 -> 90f
                    ExifInterface.ORIENTATION_ROTATE_180 -> 180f
                    ExifInterface.ORIENTATION_ROTATE_270 -> 270f
                    else -> 0f
                }
            } ?: 0f
        }.getOrDefault(0f)

        if (rotDeg == 0f) return raw
        val m = Matrix().apply { postRotate(rotDeg) }
        val rotated = Bitmap.createBitmap(raw, 0, 0, raw.width, raw.height, m, true)
        if (rotated !== raw) raw.recycle()
        return rotated
    }

    // --- Export / Print / Share ---

    fun saveFileToDownloads(context: Context, sourceFile: File, mimeType: String): String {
        val fileName = sourceFile.name
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val values = ContentValues().apply {
                put(MediaStore.Downloads.DISPLAY_NAME, fileName)
                put(MediaStore.Downloads.MIME_TYPE, mimeType)
                put(MediaStore.Downloads.IS_PENDING, 1)
            }
            val uri = context.contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                ?: error("Could not create MediaStore entry")
            context.contentResolver.openOutputStream(uri)?.use { out ->
                FileInputStream(sourceFile).use { it.copyTo(out) }
            }
            values.clear()
            values.put(MediaStore.Downloads.IS_PENDING, 0)
            context.contentResolver.update(uri, values, null, null)
            return "Downloads/$fileName"
        } else {
            @Suppress("DEPRECATION")
            val dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
            dir.mkdirs()
            val dst = File(dir, fileName)
            sourceFile.copyTo(dst, overwrite = true)
            return dst.absolutePath
        }
    }

    fun savePdfToDownloads(context: Context, sourcePdf: File): String =
        saveFileToDownloads(context, sourcePdf, "application/pdf")

    fun shareFile(context: Context, file: File, mimeType: String = "application/pdf") {
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = mimeType
            putExtra(Intent.EXTRA_STREAM, uri)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(Intent.createChooser(intent, "Share"))
    }

    fun printPdfFile(context: Context, file: File) {
        val printManager = context.getSystemService(Context.PRINT_SERVICE) as PrintManager
        val adapter = object : PrintDocumentAdapter() {
            override fun onLayout(
                oldAttributes: PrintAttributes?,
                newAttributes: PrintAttributes?,
                cancellationSignal: CancellationSignal?,
                callback: LayoutResultCallback,
                extras: Bundle?
            ) {
                if (cancellationSignal?.isCanceled == true) {
                    callback.onLayoutCancelled()
                    return
                }
                val info = PrintDocumentInfo.Builder(file.name)
                    .setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT)
                    .build()
                callback.onLayoutFinished(info, true)
            }

            override fun onWrite(
                pages: Array<out PageRange>?,
                destination: ParcelFileDescriptor,
                cancellationSignal: CancellationSignal?,
                callback: WriteResultCallback
            ) {
                runCatching {
                    FileInputStream(file).use { input ->
                        FileOutputStream(destination.fileDescriptor).use { output ->
                            input.copyTo(output)
                        }
                    }
                    callback.onWriteFinished(arrayOf(PageRange.ALL_PAGES))
                }.onFailure {
                    callback.onWriteFailed(it.message)
                }
            }
        }
        printManager.print(file.nameWithoutExtension, adapter, null)
    }
}
