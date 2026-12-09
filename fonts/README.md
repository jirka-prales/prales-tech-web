# Fonts

`Gluten.ttf` is the full variable font (OFL, see `Gluten-OFL.txt`), kept as the source.
The page loads only `gluten-tagline.woff2`: Gluten at weight 400, upright, with just the
letters of the Splat Cats tagline (about 4 KB instead of 350 KB).

When the tagline changes, remake it with [fonttools](https://github.com/fonttools/fonttools)
(`pip install fonttools brotli`):

```
fonttools varLib.instancer fonts/Gluten.ttf wght=400 slnt=0 -o /tmp/gluten-400.ttf
pyftsubset /tmp/gluten-400.ttf --text="Egg your friends. Eat first!" --flavor=woff2 \
  --layout-features='*' --output-file=fonts/gluten-tagline.woff2
```

and bump the `?v=` on the stylesheet links so browsers fetch the new CSS.
