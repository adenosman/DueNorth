const $ = id => document.getElementById(id);

let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("dn-tasks") || "[]");
} catch { }

const now = new Date();

$("date").value = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
).toISOString().slice(0, 10);


function days(d) {
    return Math.ceil(
        (new Date(d + "T23:59:59") - new Date()) / 86400000
    );
}


function score(t) {
    let d = days(t.date);

    let u =
        d < 0 ? 5 :
        d === 0 ? 5 :
        d <= 2 ? 4 :
        d <= 5 ? 3 :
        d <= 10 ? 2 : 1;

    return u * 3 + t.importance * 2 + (t.effort === 3 ? 1 : 0);
}


function why(t) {
    let d = days(t.date);

    return d < 0 ? "Overdue" :
        d === 0 ? "Due today" :
        d <= 2 ? "Due soon" :
        t.importance === 3 ? "High importance" :
        "Upcoming";
}


function save() {
    localStorage.setItem("dn-tasks", JSON.stringify(tasks));
    render();
}


function safe(s) {
    return s.replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));
}


function render() {
    let open = tasks.filter(t => !t.done);

    $("count").textContent = open.length + " open tasks";

    let f = $("filter").value;

    let arr = tasks
        .filter(t =>
            f === "all" ||
            (f === "done" ? t.done : !t.done)
        )
        .sort((a, b) =>
            Number(a.done) - Number(b.done) ||
            score(b) - score(a)
        );

    $("list").innerHTML = arr.length
        ? arr.map(t => `
            <div class="taskitem ${t.done ? "done" : ""}">
                <button data-toggle="${t.id}">
                    ${t.done ? "✓" : "○"}
                </button>

                <div class="taskinfo">
                    <b>${safe(t.name)}</b>
                    <small>
                        ${t.date} · ${why(t)} · priority ${score(t)}
                    </small>
                </div>

                <button data-del="${t.id}">×</button>
            </div>
        `).join("")
        : "<p class='muted'>No tasks in this view. Add one above.</p>";


    document.querySelectorAll("[data-toggle]").forEach(b => {
        b.onclick = () => {
            let t = tasks.find(x => x.id === b.dataset.toggle);

            t.done = !t.done;

            save();
        };
    });


    document.querySelectorAll("[data-del]").forEach(b => {
        b.onclick = () => {
            tasks = tasks.filter(x => x.id !== b.dataset.del);

            save();
        };
    });
}


$("form").onsubmit = e => {
    e.preventDefault();

    tasks.push({
        id: crypto.randomUUID(),
        name: $("name").value.trim(),
        date: $("date").value,
        effort: +$("effort").value,
        importance: +$("importance").value,
        done: false
    });

    $("name").value = "";

    save();
};


$("filter").onchange = render;

render();