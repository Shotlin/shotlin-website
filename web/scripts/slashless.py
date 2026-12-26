"""Page URLs on shotlin.in have no trailing slash: /about, not /about/.

`slashless(text)` rewrites page links, canonical URLs, structured data and sitemap entries accordingly. The site's
generators call it before writing a file, so regenerated pages stay consistent with the Worker, which redirects any
old slash URL to the slashless one. Files, the FullMart preview folder (it needs its trailing slash as a base path)
and the root "/" are left alone.
"""
import re

_ABS = re.compile(r'(https://shotlin\.in)((?:/[a-z0-9][a-z0-9-]*)+)/(?![A-Za-z0-9._~%-])')
_BARE = re.compile(r'(?<![/\w.])(shotlin\.in)((?:/[a-z0-9][a-z0-9-]*)+)/(?![A-Za-z0-9._~%-])')
_REL = re.compile(r'''(?<=["'(=])((?:/[a-z0-9][a-z0-9-]*)+)/(?=["'#?)\s>}])''')


def slashless(text: str) -> str:
    text = _ABS.sub(lambda m: m.group(0) if "fullmart-preview" in m.group(0) else m.group(1) + m.group(2), text)
    text = _BARE.sub(lambda m: m.group(0) if "fullmart-preview" in m.group(0) else m.group(1) + m.group(2), text)
    return _REL.sub(lambda m: m.group(0) if m.group(1).startswith("/fullmart-preview") else m.group(1), text)
