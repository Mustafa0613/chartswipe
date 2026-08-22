import re
from pathlib import Path
p = Path("src/ui/Screens.tsx")
s = p.read_text(encoding="utf-8")
s2 = re.sub(r' alt=""(?=[^>]* alt="")', "", s)
p.write_text(s2, encoding="utf-8")
print("alts", s.count('alt=""'), "->", s2.count('alt=""'))
