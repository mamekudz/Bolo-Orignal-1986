import { readFileSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { ReadShape } from "./docs/classic.mjs";

const site = new URL("./docs/", import.meta.url);
function bank(file) {
    const data = readFileSync(new URL(file, site));
    return new DataView(data.buffer, data.byteOffset, data.byteLength);
}
const font = bank("AVANTG18.SHL");
const art = bank("BOLO.SHL");

// A4 landscape with a centered 640 x 400 monochrome image.
function makePdf(bitmap) {
    const compressed = deflateSync(bitmap);
    const parts = [Buffer.from("%PDF-1.4\n")];
    const offsets = [0];
    function object(...content) {
        offsets.push(Buffer.concat(parts).length);
        parts.push(Buffer.from((offsets.length - 1) + " 0 obj\n"));
        for (const item of content) parts.push(Buffer.from(item));
        parts.push(Buffer.from("\nendobj\n"));
    }
    object("<< /Type /Catalog /Pages 2 0 R >>");
    object("<< /Type /Pages /Count 1 /Kids [3 0 R] >>");
    object("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Sheet 4 0 R >> >> /Contents 5 0 R >>");
    object("<< /Type /XObject /Subtype /Image /Width 640 /Height 400 /ColorSpace /DeviceGray /BitsPerComponent 1 /Interpolate false /Filter /FlateDecode /Length " + compressed.length + " >>\nstream\n", compressed, "\nendstream");
    const paint = "q 768 0 0 480 36.945 57.64 cm /Sheet Do Q\n";
    object("<< /Length " + paint.length + " >>\nstream\n" + paint + "endstream");
    const end = Buffer.concat(parts).length;
    parts.push(Buffer.from("xref\n0 6\n0000000000 65535 f \n" + offsets.slice(1).map(n => String(n).padStart(10,"0") + " 00000 n \n").join("") + "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + end + "\n%%EOF\n"));
    return Buffer.concat(parts);
}

for (const lang of ["de","en"]) {
    const bitmap = Buffer.alloc(80 * 400, 255);
    function draw(shape, left, top) {
        for (let y = 0; y < shape.height; y++) {
            for (let x = 0; x < shape.width; x++) {
                if (!(shape.image[(x >> 3) * shape.height + y] & (128 >> (x & 7)))) continue;
                const px = left + shape.ox + x, py = top + shape.oy + y;
                if (px >= 0 && px < 640 && py >= 0 && py < 400) bitmap[80 * py + (px >> 3)] &= ~(128 >> (px & 7));
            }
        }
    }
    function line(message, baseline) {
        const glyphs = Array.from(message, ch => ReadShape(font, ch.charCodeAt(0)));
        let x = Math.floor((640 - glyphs.reduce((sum, g) => sum + g.width, 0)) / 2);
        for (const g of glyphs) { draw(g, x, baseline); x += g.width; }
    }
    // Original rail and menu artwork. Their placement on paper is reconstructed.
    for (let x = 8; x < 632; x += 16) for (const y of [0,392]) draw(ReadShape(art,21), x,y);
    for (let y = 8; y < 392; y += 16) for (const x of [0,632]) draw(ReadShape(art,22), x,y);
    for (const x of [0,632]) for (const y of [0,392]) draw(ReadShape(art,20), x,y);
    draw(ReadShape(art,113),245,26);
    draw(ReadShape(art,112),398,26);
    const de = lang === "de";
    line(de ? "!!  G R A T U L A T I O N  !!" : "!!  C O N G R A T U L A T I O N  !!",150);
    line(de ? "Du hast den MEGA-GHOST besiegt !" : "You have beaten the MEGA-GHOST !",180);
    line(de ? "S P I E L" : "G A M E",240);
    line(de ? "E N D E" : "O V E R",270);
    writeFileSync(new URL("victory-" + lang + ".pdf",site), makePdf(bitmap));
}
