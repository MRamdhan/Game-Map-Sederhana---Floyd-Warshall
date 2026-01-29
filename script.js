const INF = 99999;
const size = 5;
const totalNodes = size * size;

// Map layout
// P = Player, G = Goal, X = Obstacle, . = Path
const mapData = [
    "P...X",
    ".X.X.",
    "X....",
    "..XX.",
    "....G"
];

let dist = Array.from({ length: totalNodes }, () =>
    Array(totalNodes).fill(INF)
);

let next = Array.from({ length: totalNodes }, () =>
    Array(totalNodes).fill(null)
);

function index(r, c) {
    return r * size + c;
}

// Render Map
function renderMap(path = []) {
    const map = document.getElementById("map");
    map.innerHTML = "";

    mapData.forEach((row, r) => {
        [...row].forEach((cell, c) => {
            const div = document.createElement("div");
            div.classList.add("cell");

            const idx = index(r, c);

            if (cell === "P") div.classList.add("player");
            if (cell === "G") div.classList.add("goal");
            if (cell === "X") div.classList.add("obstacle");
            if (path.includes(idx)) div.classList.add("path");

            div.textContent = cell !== "." ? cell : "";
            map.appendChild(div);
        });
    });
}

// Build Graph
function buildGraph() {
    for (let i = 0; i < totalNodes; i++) dist[i][i] = 0;

    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (mapData[r][c] === "X") continue;

            const from = index(r, c);
            const directions = [
                [0, 1], [1, 0], [0, -1], [-1, 0]
            ];

            directions.forEach(([dr, dc]) => {
                const nr = r + dr;
                const nc = c + dc;

                if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
                    if (mapData[nr][nc] !== "X") {
                        const to = index(nr, nc);
                        dist[from][to] = 1;
                        next[from][to] = to;
                    }
                }
            });
        }
    }
}

// Floyd Warshall
function floydWarshall() {
    for (let k = 0; k < totalNodes; k++) {
        for (let i = 0; i < totalNodes; i++) {
            for (let j = 0; j < totalNodes; j++) {
                if (dist[i][k] + dist[k][j] < dist[i][j]) {
                    dist[i][j] = dist[i][k] + dist[k][j];
                    next[i][j] = next[i][k];
                }
            }
        }
    }
}

// Find Path
function getPath(u, v) {
    if (next[u][v] === null) return [];

    let path = [u];
    while (u !== v) {
        u = next[u][v];
        path.push(u);
    }
    return path;
}

// Main
function animatePath(path) {
    let step = 0;
    const interval = setInterval(() => {
        renderMap(path.slice(0, step + 1));
        step++;

        if (step > path.length) {
            clearInterval(interval);
        }
    }, 300);
}

function findPath() {
    buildGraph();
    floydWarshall();

    let start, end;

    mapData.forEach((row, r) => {
        [...row].forEach((cell, c) => {
            if (cell === "P") start = index(r, c);
            if (cell === "G") end = index(r, c);
        });
    });

    const path = getPath(start, end);
    if (path.length > 0) {
        animatePath(path);
    } else {
        renderMap();
    }

    document.getElementById("result").textContent =
        path.length > 0
            ? `Jarak Terpendek: ${path.length - 1} langkah`
            : "Tidak ada jalur!";
}

renderMap();
