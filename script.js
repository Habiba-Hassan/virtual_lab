function parseAndValidate(rawData) {

    const lines = rawData.split('\n').map(l => l.trim()).filter(l => l !== '');
    const processes = [];
    const ids = new Set();

    for (let line of lines) {

        const parts = line.split(',');

        if (parts.length !== 3) {
            alert("Invalid format. Use ID,Arrival,Burst");
            return null;
        }

        const [idStr, atStr, btStr] = parts;

        if (!idStr || !atStr || !btStr) {
            alert("Missing values are not allowed.");
            return null;
        }

        const id = Number(idStr);
        const arrival = Number(atStr);
        const burst = Number(btStr);

        if (!Number.isInteger(id) || !Number.isInteger(arrival) || !Number.isInteger(burst)) {
            alert("All values must be valid integers.");
            return null;
        }

        if (arrival < 0) {
            alert("Arrival time cannot be negative.");
            return null;
        }

        if (burst <= 0) {
            alert("Burst time must be > 0.");
            return null;
        }

        if (ids.has(id)) {
            alert("Duplicate process IDs are not allowed.");
            return null;
        }

        ids.add(id);

        processes.push({
            id,
            arrival,
            burst,
            remaining: burst,
            finish: 0,
            wt: 0,
            tat: 0,
            rt: -1,
            color: `hsl(${(id * 137) % 360}, 65%, 50%)`
        });
    }

    return processes;
}

function runSimulation() {

    const quantumValue = document.getElementById('quantum').value.trim();
const quantum = Number(quantumValue);

if (!Number.isInteger(quantum) || quantum <= 0) {
    alert("Quantum must be a positive integer.");
    return;
    }
    const rawData = document.getElementById('processData').value.trim();

    if (!rawData) {
        alert("Please enter process data.");
        return;
    }


    const processes = parseAndValidate(rawData);
    if (!processes) return;

    const srtfResults = solveSRTF(structuredClone(processes));
    const rrResults = solveRR(structuredClone(processes), quantum);

    displayResults('srtf', srtfResults);
    displayResults('rr', rrResults);

    displayQueueHistory(rrResults.queueHistory);

    generateComparison(srtfResults.procs, rrResults.procs);

    document.getElementById('resultsArea').style.display = 'block';
}

function solveSRTF(procs) {

    let time = 0;
    let completed = 0;
    let timeline = [];

    while (completed < procs.length) {

        let available = procs.filter(p => p.arrival <= time && p.remaining > 0);

        if (available.length === 0) {
            timeline.push({
    id: "IDLE",
    color: "#bdc3c7",
    start: time,
    end: time + 1
    });
            time++;
            continue;
        }

        available.sort((a, b) =>
            a.remaining - b.remaining || a.arrival - b.arrival
        );

        let p = available[0];

        if (p.rt === -1) p.rt = time - p.arrival;

        p.remaining--;
        timeline.push({
    id: p.id,
    color: p.color,
    start: time,
    end: time + 1
    });
        time++;

        if (p.remaining === 0) {
            p.finish = time;
            p.tat = p.finish - p.arrival;
            p.wt = p.tat - p.burst;
            completed++;
        }
    }

    return { procs, timeline };
}

function solveRR(procs, q) {

    let time = 0;
    let completed = 0;
    let queue = [];
    let timeline = [];
    let queueHistory = [];
    let i = 0;

    procs.sort((a, b) => a.arrival - b.arrival);

    while (completed < procs.length) {

        while (i < procs.length && procs[i].arrival <= time) {
            queue.push(procs[i++]);
        }

        if (queue.length === 0) {
            timeline.push({
    id: "IDLE",
    color: "#bdc3c7",
    start: time,
    end: time + 1
    });
            time++;
            continue;
        }

        let p = queue.shift();

        if (p.rt === -1) p.rt = time - p.arrival;

        let exec = Math.min(q, p.remaining);

        for (let k = 0; k < exec; k++) {

    timeline.push({
        id: p.id,
        color: p.color,
        start: time + k,
        end: time + k + 1
    });

}

        time += exec;
        p.remaining -= exec;

        while (i < procs.length && procs[i].arrival <= time) {
            queue.push(procs[i++]);
        }
        if (p.remaining > 0) {

    queue.push(p);

} else {

    p.finish = time;
    p.tat = p.finish - p.arrival;
    p.wt = p.tat - p.burst;
    completed++;
}
        queueHistory.push({
    time: time,
    queue: queue.map(p => "P" + p.id)
});

    }

    return { procs, timeline, queueHistory };
}

function displayResults(type, data) {

    const table = document.querySelector(`#${type}Table tbody`);
    const gantt = document.getElementById(`${type}Gantt`);

    table.innerHTML = "";
    gantt.innerHTML = "";

    data.procs.forEach(p => {
        table.innerHTML += `
        <tr>
            <td>P${p.id}</td>
            <td>${p.arrival}</td>
            <td>${p.burst}</td>
            <td>${p.wt}</td>
            <td>${p.tat}</td>
            <td>${p.rt}</td>
        </tr>`;
    });
    const avgWT =
    (data.procs.reduce((sum, p) => sum + p.wt, 0)
    / data.procs.length).toFixed(2);

const avgTAT =
    (data.procs.reduce((sum, p) => sum + p.tat, 0)
    / data.procs.length).toFixed(2);

const avgRT =
    (data.procs.reduce((sum, p) => sum + p.rt, 0)
    / data.procs.length).toFixed(2);

table.innerHTML += `
<tr class="avg-row">
    <td colspan="3"><b>Average</b></td>
    <td><b>${avgWT}</b></td>
    <td><b>${avgTAT}</b></td>
    <td><b>${avgRT}</b></td>
</tr>
`;
    

    data.timeline.forEach((step, index) => {

    const wrapper = document.createElement("div");
    wrapper.className = "gantt-wrapper";

    const div = document.createElement("div");
    div.className = "gantt-block";
    div.style.backgroundColor = step.color;
    div.style.width = ((step.end - step.start) * 45) + "px";
    div.textContent = step.id === "IDLE" ? "" : "P" + step.id;

    const timeLabel = document.createElement("div");
    timeLabel.className = "time-label";
    timeLabel.textContent = step.start;

    wrapper.appendChild(div);
    wrapper.appendChild(timeLabel);

    gantt.appendChild(wrapper);

    if (index === data.timeline.length - 1) {

        const finalTime = document.createElement("div");
        finalTime.className = "time-label final-time";
        finalTime.textContent = step.end;

        wrapper.appendChild(finalTime);
    }

});
}

function displayQueueHistory(history) {

    const queueDiv = document.getElementById('readyQueue');

    queueDiv.innerHTML = "";

    history.forEach(step => {

        const item = document.createElement("div");

        item.style.marginBottom = "8px";

        item.innerHTML = `
            <b>t=${step.time}</b> :
            ${step.queue.join(" → ") || "Empty"}
        `;

        queueDiv.appendChild(item);

    });

}
function generateComparison(srtf, rr) {

    const avg = (arr, key) =>
        arr.reduce((sum, p) => sum + p[key], 0) / arr.length;

    const srtfWT = avg(srtf, 'wt');
    const rrWT = avg(rr, 'wt');

    const srtfTAT = avg(srtf, 'tat');
    const rrTAT = avg(rr, 'tat');

    const srtfRT = avg(srtf, 'rt');
    const rrRT = avg(rr, 'rt');

    let analysis = "";

    // Waiting Time
    if (srtfWT < rrWT) {
        analysis += `
        SRTF achieved better average waiting time.<br>
        `;
    } else {
        analysis += `
        Round Robin achieved better average waiting time.<br>
        `;
    }

    // Turnaround Time
    if (srtfTAT < rrTAT) {
        analysis += `
        SRTF achieved better average turnaround time.<br>
        `;
    } else {
        analysis += `
        Round Robin achieved better average turnaround time.<br>
        `;
    }

    // Response Time
    if (rrRT < srtfRT) {
        analysis += `
        Round Robin achieved faster response time.<br>
        `;
    } else {
        analysis += `
        SRTF achieved faster response time.<br>
        `;
    }

    // Fairness
    analysis += `
    Round Robin appeared fairer because all processes received CPU time regularly.<br>
    `;

    // Short jobs
    analysis += `
    SRTF favored short jobs and completed them earlier.<br>
    `;

    document.getElementById('comparisonText').innerHTML = `

    <h3>Average Metrics</h3>

    <b>Average WT:</b>
    SRTF = ${srtfWT.toFixed(2)}
    |
    RR = ${rrWT.toFixed(2)}
    <br><br>

    <b>Average TAT:</b>
    SRTF = ${srtfTAT.toFixed(2)}
    |
    RR = ${rrTAT.toFixed(2)}
    <br><br>

    <b>Average RT:</b>
    SRTF = ${srtfRT.toFixed(2)}
    |
    RR = ${rrRT.toFixed(2)}
    <br><br>

    <h3>Analysis</h3>

    ${analysis}

    `;

    // Final Recommendation

    let recommendation = "";

    if (srtfWT < rrWT && srtfTAT < rrTAT) {

        recommendation = `
        SRTF is recommended for workloads focused on efficiency and minimizing waiting time.
        `;

    } else {

        recommendation = `
        Round Robin is recommended for interactive systems requiring fairness and responsiveness.
        `;
    }

    document.getElementById('finalConclusion').innerHTML = `

    <h3>Final Conclusion</h3>

    ${recommendation}
    <br><br>

    The selected quantum significantly affects Round Robin performance.
    Smaller quantum values improve fairness but increase context switching overhead.

    `;
}

function loadScenario(type) {

    const processArea = document.getElementById('processData');
    const quantumField = document.getElementById('quantum');

    if (type === 'A') {

        // Basic mixed workload
        processArea.value =
`1,0,5
2,1,3
3,2,8
4,3,2`;

        quantumField.value = 2;
    }

    else if (type === 'B') {

        // Quantum sensitivity
        processArea.value =
`1,0,10
2,1,4
3,2,5`;

        quantumField.value = 1;
    }

    else if (type === 'C') {

        // Short-job-heavy case
        processArea.value =
`1,0,12
2,1,1
3,2,2
4,3,1
5,4,2`;

        quantumField.value = 2;
    }

    else if (type === 'D') {

        // Interactive fairness case
        processArea.value =
`1,0,20
2,1,3
3,2,3
4,3,3`;

        quantumField.value = 2;
    }

    else if (type === 'E') {

        // Validation case
        processArea.value =
`1,-1,5
1,2,0`;

        quantumField.value = -2;
    }

}