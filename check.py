"""Checks the files in content/ and guided/ for mistakes. Run it with: python3 check.py"""

import json
import re
import sys
from pathlib import Path

CONTENT = Path(__file__).parent / "content"
GUIDED = Path(__file__).parent / "guided"
LEVELS = ("Start here", "Core", "Useful")
SUGGESTION = re.compile(r"^Suggested (material|learning platform): \[.+\]\(https://\S+\)$")

problems = []
contents = json.loads((CONTENT / "contents.json").read_text(encoding="utf-8"))
roles = contents["roles"]
area_names = set()
topic_count = 0


def check_file(name):
    global topic_count
    path = CONTENT / name
    if not path.exists():
        problems.append(f"{name}: listed in contents.json but the file is missing")
        return

    area, topics, area_roles, area_line = None, set(), set(), 0

    def finish_area():
        if area and not topics:
            problems.append(f"{name}:{area_line}: {area} has no topics")

    for number, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        line = raw.strip()
        where = f"{name}:{number}"

        if not line:
            continue
        if line.startswith("## "):
            finish_area()
            area, topics, area_roles, area_line = line[3:].strip(), set(), set(), number
            if area in area_names:
                problems.append(f"{where}: there is already an area called {area}")
            area_names.add(area)
        elif line.startswith("# "):
            continue
        elif area is None:
            problems.append(f"{where}: this line comes before the first area")
        elif line.startswith("- "):
            topic = line[2:].strip()
            if topic in topics:
                problems.append(f"{where}: {topic} is already listed in {area}")
            topics.add(topic)
            topic_count += 1
        elif line.startswith(tuple(level + ":" for level in LEVELS)):
            for role in (part.strip() for part in line.split(":", 1)[1].split(",")):
                if role not in roles:
                    problems.append(f"{where}: {role or 'an empty name'} is not a role in contents.json")
                if role in area_roles:
                    problems.append(f"{where}: {role} is listed twice for {area}")
                area_roles.add(role)
        elif line.startswith("Suggested"):
            if not SUGGESTION.match(line):
                problems.append(f"{where}: suggestions look like Suggested material: [Name](https://...)")
        else:
            problems.append(f"{where}: not sure what this line is: {line}")
    finish_area()


for file_name in contents["sections"]:
    check_file(file_name)

for path in CONTENT.glob("*.md"):
    if path.name not in contents["sections"]:
        problems.append(f"{path.name}: not listed in contents.json, so it won't appear")



def check_guided(path):
    columns = 0
    for number, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        line = raw.strip()
        where = f"guided/{path.name}:{number}"

        if line.startswith("|"):
            cells = line.count("|") - 1
            if columns and cells != columns:
                problems.append(f"{where}: this row has {cells} columns, but the table has {columns}")
            columns = columns or cells
        else:
            columns = 0
            if line and not re.match(r"(#{1,2} |- |\d+\. )", line):
                problems.append(f"{where}: this line won't show. Use a heading, a list or a table")
        if line.count("](") != len(re.findall(r"\[[^\]]+\]\(https://[^\s)]+\)", line)):
            problems.append(f"{where}: links look like [Name](https://...)")


role_files = {role.lower().replace(" ", "-") + ".md" for role in roles}
for path in sorted(GUIDED.glob("*.md")):
    if path.name not in role_files:
        problems.append(f"guided/{path.name}: doesn't match a role in contents.json, so it won't appear")
    check_guided(path)

if problems:
    print("\n".join(problems))
    sys.exit(1)
print(f"All good: {topic_count} topics in {len(area_names)} areas.")
