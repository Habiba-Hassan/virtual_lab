# OS Project C2: CPU Scheduling Simulator (RR vs SRTF)

## Overview
This project is a web-based simulator designed to compare two fundamental CPU scheduling algorithms:
1.  **Shortest Remaining Time First (SRTF)**: A preemptive algorithm focusing on minimizing waiting time by prioritizing shorter tasks.
2.  **Round Robin (RR)**: A preemptive algorithm focusing on fairness by giving each process a fixed time slice (Quantum).

## Features
- **Dual Algorithm Simulation**: Run the same dataset through both RR and SRTF simultaneously for fair comparison.
- **Dynamic Gantt Charts**: Visual representation of the CPU timeline for both algorithms.
- **Detailed Metrics**: Automatic calculation of Arrival Time (AT), Burst Time (BT), Waiting Time (WT), Turnaround Time (TAT), and Response Time (RT).
- **Ready Queue Tracking**: Real-time view of the Round Robin ready queue.
- **Input Validation**: Robust error handling for negative values, zero burst times, and duplicate IDs.
- **Pre-set Scenarios**: Quick-load buttons for Scenario A through E as required by the course handout.

## Technologies Used
- **HTML5**: Structural layout.
- **CSS3**: Styling, layout, and Gantt chart aesthetics.
- **JavaScript (ES6)**: Core logic, scheduling algorithms, and dynamic DOM manipulation.

## How to Run
1.  Ensure all files (`index.html`, `style.css`, `script.js`) are in the same folder.
2.  Open `index.html` using any modern web browser (Chrome, Firefox, Edge, etc.).
3.  Enter process data in the format `ID,Arrival,Burst` (one per line).
4.  Enter the Time Quantum for Round Robin.
5.  Click **"Run Simulation"** to view results.

## Project Structure
- `index.html`: The main user interface and result containers.
- `style.css`: Modern responsive design and Gantt chart styling.
- `script.js`: Contains `solveSRTF`, `solveRR`, and validation logic.
- `README.md`: Project documentation.
