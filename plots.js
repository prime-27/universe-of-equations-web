// Each experiment defines the x range, axis labels and response function.
const experiments = {
  normal: p => [-8, 8, "x", "Density", x =>
    Math.exp(-0.5 * ((x - p.mean) / p.sigma) ** 2) / (p.sigma * Math.sqrt(2 * Math.PI))],
  "biology-growth": p => [0, 20, "Time", "Population", t =>
    p.capacity / (1 + (p.capacity / 10 - 1) * Math.exp(-p.rate * t))],
  "ideal-gas": p => [1, 20, "Volume (L)", "Pressure (kPa)", v => p.moles * 8.314 * p.temp / v],
  ohm: p => [0, 5, "Current (A)", "Voltage (V)", i => i * p.resistance],
  "beer-lambert": p => [0, 1, "Concentration (mol/L)", "Absorbance", x => p.epsilon * p.length * x],
  hubble: p => [0, 100, "Distance (Mpc)", "Velocity (km/s)", x => x * p.hubble]
};

for (const entry of equations) {
  const model = experiments[entry.id];
  if (!model) continue;
  entry.metrics = p => {
    const [min, max, , label, value] = model(p);
    return [min, (min + max) / 2, max].map(x => [label + " at " + x, +value(x).toPrecision(4), ""]);
  };
  entry.draw = (c, w, h, t, p) => {
    const [min, max, horizontal, vertical, value] = model(p);
    const xs = Array.from({length: 401}, (_, i) => min + (max - min) * i / 400);
    const peak = Math.max(...xs.map(value));
    const left = 54, bottom = h * .78;
    const X = x => left + (w - left - 30) * (x - min) / (max - min);
    const Y = x => bottom - h * .46 * value(x) / peak;
    c.save();
    grid(c, w, h);
    c.strokeStyle = "#77849c";
    c.beginPath();
    c.moveTo(left, h * .29);
    c.lineTo(left, bottom);
    c.lineTo(w - 25, bottom);
    c.stroke();
    c.strokeStyle = "#75e1d3";
    c.lineWidth = 2.5;
    c.beginPath();
    for (const x of xs) c.lineTo(X(x), Y(x));
    c.stroke();
    c.fillStyle = "#eef2fa";
    c.font = "12px monospace";
    c.fillText(vertical, left, h * .26);
    c.textAlign = "center";
    c.fillText(horizontal, w / 2, bottom + 22);
    c.fillText(min, left, bottom + 18);
    c.fillText(max, w - 30, bottom + 18);
    c.fillText(+peak.toPrecision(3), 26, h * .32);
    const x = min + (max - min) * (t % 10) / 10;
    dot(c, X(x), Y(x), 5, "#f1c477");
    c.fillStyle = "#f1c477";
    c.fillText(x.toFixed(2) + " → " + value(x).toPrecision(4), w / 2, h * .19);
    c.restore();
  };
}
