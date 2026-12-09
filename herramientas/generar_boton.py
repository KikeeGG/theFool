"""Regenera boton.html a partir de herramientas/sync.js.

Uso (desde la raíz del repositorio):
    python3 herramientas/generar_boton.py
"""
import html
import pathlib
import re
import urllib.parse

RAIZ = pathlib.Path(__file__).resolve().parent.parent
codigo = (RAIZ / "herramientas" / "sync.js").read_text(encoding="utf-8")
marcador = "javascript:" + urllib.parse.quote(codigo, safe="()=>{}[];,.!?'*_-+/:&|$@~")

pagina = (RAIZ / "boton.html").read_text(encoding="utf-8")
pagina = re.sub(r'(class="btn" href=")[^"]*(")', lambda m: m.group(1) + html.escape(marcador, quote=True) + m.group(2), pagina)
pagina = re.sub(r'(<textarea id="c" readonly>)[^<]*(</textarea>)', lambda m: m.group(1) + html.escape(marcador) + m.group(2), pagina)
(RAIZ / "boton.html").write_text(pagina, encoding="utf-8")
print(f"boton.html actualizado ({len(marcador)} caracteres de marcador)")
