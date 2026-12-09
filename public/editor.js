document.addEventListener("DOMContentLoaded", () => {
    let blockCounter = 0;
    let verticalColumnCounter = 0;
    let horizontalColumnCounter = 0;
    let pigCounter = 0;
    let roofCounter = 0;
    let floorCounter = 0;

    // Add any level element here
    const levelElements = ["block", "hcolumn", "vcolumn", "roof", "pig", "floor", "catapult"];

    const editor = document.getElementById('editor');
    const levelIdInput = document.getElementById('level-id');
    const loadLevelIdInput = document.getElementById('load-level-id');

    function px(value) {
        return typeof value === 'number' ? `${value}px` : value;
    }

    function makeDraggable(el, container, onStop) {
        el.style.touchAction = 'none';

        el.addEventListener("pointerdown", (event) => {
            if (event.button != 0) {
                return;
            }

            event.preventDefault();

            const startX = event.clientX;
            const startY = event.clientY;
            const startLeft = el.offsetLeft;
            const startTop = el.offsetTop;

            const maxLeft = container.clientWidth - el.offsetWidth;
            const maxTop = container.clientHeight - el.offsetHeight;

            el.setPointerCapture(event.pointerId);

            function onMove(event) {                
                const left = Math.min(Math.max(0, startLeft + event.clientX - startX), maxLeft);
                const top = Math.min(Math.max(0, startTop + event.clientY - startY), maxTop);
                el.style.left = `${left}px`;
                el.style.top = `${top}px`;
            }

            function onUp(event) {
                el.releasePointerCapture(event.pointerId);
                el.removeEventListener("pointermove", onMove);
                el.removeEventListener("pointerup", onUp);
                el.removeEventListener("pointercancel", onUp);
            }

            el.addEventListener("pointermove", onMove);
            el.addEventListener("pointerup", onUp);
            el.addEventListener("pointercancel", onUp);
        });
    }

    function createShape(id, x, y, shapeName) {
        const shape = document.createElement("div");
        shape.className = shapeName;
        shape.id = id;
        shape.style.top = px(y);
        shape.style.left = px(x);
        editor.appendChild(shape);
        return shape;
    }

    function getLevelId(element) {
        // Modify this switch for any new level element
        switch (element) {
            case "block":
                return `${element}-${blockCounter++}`;                

            case "hcolumn":
                return `${element}-${horizontalColumnCounter}`;                

            case "vcolumn":
                return `${element}-${verticalColumnCounter}`;                

            case "roof":
                return `${element}-${roofCounter}`;

            case "pig":
                return `${element}-${pigCounter}`;                

            case "floor":
                return `${element}-${floorCounter}`;                

            case "catapult":
                return `${element}-0`;                
        }
    }

    levelElements.forEach((element) => {
        document.getElementById(`add-${element}`).addEventListener("click", () => {
            let elemId = getLevelId(element);    
            const elem = createShape(elemId, "10px", "10px", element);
            makeDraggable(elem, editor, (event) => { });
            elem.addEventListener("click", (event) => {
                event.stopPropagation();
            });

            elem.addEventListener("contextmenu", (event) => {
                event.preventDefault();
                if (confirm(`Delete this ${element}?`)) {
                    elem.remove();
                }
            });
        });
    });

    document.getElementById("save-level").addEventListener("click", async () => {
        const levelId = levelIdInput.value.trim();

        if (!levelId) {
            alert("Please enter a Level ID to save.");
            return;
        }

        const levelData = {
            blocks: [],
            pigs: [],
            hcolumns: [],
            vcolumns: [],
            floors: [],
            roofs: [],
            catapult: [],
        }

        levelData.blocks = Array.from(document.querySelectorAll(".block"), (b) => {
            console.log(b);
            const { width, height } = contentSize(b);
            return {
                id: b.id,
                x: b.offsetLeft,
                y: b.offsetTop,
                width,
                height,
                type: "block"
            };
        });

        levelData.pigs = Array.from(document.querySelectorAll(".pig"), (p) => {
            const { width, height } = contentSize(p);
            return {
                id: p.id,
                x: p.offsetLeft,
                y: p.offsetTop,
                width,
                height,
                type: "pig"
            };
        });

        levelData.hcolumns = Array.from(document.querySelectorAll(".hcolumn"), (hc) => {
            const { width, height } = contentSize(hc);
            return {
                id: hc.id,
                x: hc.offsetLeft,
                y: hc.offsetTop,
                width,
                height,
                type: "hcolumn"
            };
        });

        levelData.vcolumns = Array.from(document.querySelectorAll(".vcolumn"), (vc) => {
            const { width, height } = contentSize(vc);
            return {
                id: vc.id,
                x: vc.offsetLeft,
                y: vc.offsetTop,
                width,
                height,
                type: "vcolumn"
            };
        });

        levelData.floors = Array.from(document.querySelectorAll(".floor"), (f) => {
            const { width, height } = contentSize(f);
            return {
                id: f.id,
                x: f.offsetLeft,
                y: f.offsetTop,
                width,
                height,
                type: "floor"
            };
        });

        levelData.roofs = Array.from(document.querySelectorAll(".roof"), (r) => {
            const { width, height } = contentSize(r);
            return {
                id: r.id,
                x: r.offsetLeft,
                y: r.offsetTop,
                width,
                height,
                type: "roof"
            };
        });

        levelData.catapult = Array.from(document.querySelectorAll(".catapult"), (cat) => {
            const { width, height } = contentSize(cat);
            return {
                id: cat.id,
                x: cat.offsetLeft,
                y: cat.offsetTop,
                width,
                height,
                type: "catapult"
            };
        });

        if (levelData.length === 0) {
            alert("The level is empty. C'mon hooman...");
            return;
        }

        try {
            const res = await fetch("/level/" + encodeURIComponent(levelId), {
                method: "POST",
                headers: { "Content-type": "application/json" },
                body: JSON.stringify(levelData)
            });

            const text = await res.text();
            if (!res.ok) {
                alert("Error saving level: " + text);
            }

            alert(text);
        } catch(error) {
            alert("Error saving level: " + error.message);
        }
    });

    document.getElementById("load-level").addEventListener("click", async () => {
        const loadLevelId = loadLevelIdInput.value.trim();

        if (!loadLevelId) {
            alert("Please enter a Level ID to load.");
            return;
        }

        try {
            const res = await fetch("/level/" + encodeURIComponent(loadLevelId), {
                method: "GET",
                headers: { "Content-type": "application/json" },                
            });

            if (!res.ok) {
                alert("Error loading level: " + body);
            }

            editor.replaceChildren();

            const body = await res.json();
                        
            for (const [key, value] of Object.entries(body)) {
                // loop through value which is an array of elements
                value.forEach((element, index) => {
                    // append each element to editor
                    createShape(element.id, element.x ? element.x : 0, element.y ? element.y : 0, element.type);                    
                });
            }
        } catch (error) {
            alert("Error loading level: " + error.message);
        }
    });

    function contentSize(el) {
        const cs = getComputedStyle(el);
        return {
            width: el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
            height: el.clientHeight - parseFloat(cs.paddingToP) - parseFloat(cs.paddingBottom),

        }
    }
});