#!/bin/sh
# skill-metrics.sh <skill-dir>
# Prints per-file line and word counts with a tree total, the SKILL.md
# description character count (cap 1024), the table-of-contents check for
# references over 100 lines, and the one-level-deep check (every reference
# named in SKILL.md; no reference linking onward; reference-path mentions
# outside a plain-text "Related:" line are reported for auditor review).
# Prints facts and FLAG/REVIEW lines. Verdicts belong to the auditor.
set -u

dir=${1:-}
if [ -z "$dir" ] || [ ! -d "$dir" ]; then
  echo "usage: skill-metrics.sh <skill-dir>" >&2
  exit 2
fi
skill_md="$dir/SKILL.md"
if [ ! -f "$skill_md" ]; then
  echo "FLAG: no SKILL.md in $dir"
  exit 1
fi

echo "== File counts (lines, words) =="
find "$dir" -type f \( -name '*.md' -o -name '*.sh' \) | sort | xargs wc -l -w

echo
echo "== Description =="
desc=$(sed -n 's/^description:[[:space:]]*//p' "$skill_md" | head -n 1 | sed 's/^"//; s/"$//')
if [ -z "$desc" ]; then
  echo "FLAG: no single-line description found in SKILL.md frontmatter"
else
  chars=$(printf '%s' "$desc" | wc -m | tr -d ' ')
  echo "characters: $chars (cap 1024)"
  if [ "$chars" -gt 1024 ]; then
    echo "FLAG: description over the 1024 character cap"
  fi
fi

echo
echo "== References: size and table of contents =="
if [ -d "$dir/references" ]; then
  for f in "$dir"/references/*.md; do
    [ -e "$f" ] || continue
    lines=$(wc -l < "$f" | tr -d ' ')
    if [ "$lines" -gt 100 ]; then
      if head -n 30 "$f" | grep -qiE 'contents|^- \[.*\]\(#'; then
        echo "OK: references/$(basename "$f") has $lines lines and a table of contents"
      else
        echo "FLAG: references/$(basename "$f") has $lines lines and no table of contents in its first 30 lines"
      fi
    else
      echo "OK: references/$(basename "$f") has $lines lines (no table of contents required)"
    fi
  done
else
  echo "no references/ directory"
fi

echo
echo "== One level deep =="
if [ -d "$dir/references" ]; then
  for f in "$dir"/references/*.md; do
    [ -e "$f" ] || continue
    base=$(basename "$f")
    if grep -q "references/$base" "$skill_md"; then
      echo "OK: references/$base is named in SKILL.md"
    else
      echo "FLAG: references/$base is not named in SKILL.md"
    fi
    links=$(grep -nE '\]\([^)]*\.md[^)]*\)' "$f" || true)
    if [ -n "$links" ]; then
      echo "FLAG: references/$base contains markdown links to other files:"
      printf '%s\n' "$links" | sed 's/^/    /'
    fi
    mentions=$(grep -n 'references/' "$f" | grep -v 'Related:' || true)
    if [ -n "$mentions" ]; then
      echo "REVIEW: references/$base mentions reference paths outside a Related line:"
      printf '%s\n' "$mentions" | sed 's/^/    /'
    fi
  done
fi

echo
echo "Done. FLAG and REVIEW lines are auditor work items, not verdicts."
