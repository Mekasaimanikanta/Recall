import sys
import xml.etree.ElementTree as ET
import zipfile

WORD = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"

with zipfile.ZipFile(sys.argv[1]) as document:
    info = document.getinfo("word/document.xml")
    if info.file_size > 2_000_000:
        raise ValueError("Document XML is too large")
    data = document.read(info)

if b"<!DOCTYPE" in data.upper():
    raise ValueError("Unexpected XML document type")

root = ET.fromstring(data)
for paragraph in root.iter(WORD + "p"):
    text = "".join(node.text or "" for node in paragraph.iter(WORD + "t"))
    if text.strip():
        print(text)
