export function draw(canvas, data, sun, short, preferred, color) {
  const ctx = canvas.getContext("2d");
  const scale = canvas.width / 860;
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
  ctx.fillStyle = "#ecebda";
  ctx.fillRect(-430, -430, 860, 860);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  function path(points, dx = 0, dy = 0) {
    ctx.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) ctx.moveTo(x + dx, y + dy);
      else ctx.lineTo(x + dx, y + dy);
    });
  }

  for (const canal of data.canals) {
    path(canal);
    ctx.lineWidth = 22;
    ctx.strokeStyle = "#87bfc3";
    ctx.stroke();
  }
  for (const { a, b } of data.edges) {
    path([data.nodes[a], data.nodes[b]]);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = "#fbf8ec";
    ctx.stroke();
  }

  if (sun.elevation > 0) {
    // Fill one combined path so overlapping shadows share the same opacity.
    ctx.beginPath();
    for (const { height, footprint } of data.buildings) {
      const reach = Math.min(height / sun.slope, 1600);
      const dx = -sun.x * reach;
      const dy = -sun.y * reach;
      for (let i = 0; i < footprint.length; i++) {
        const [ax, ay] = footprint[i];
        const [bx, by] = footprint[(i + 1) % footprint.length];
        const forward = (bx - ax) * dy - (by - ay) * dx >= 0;
        const [sx, sy, ex, ey] = forward ? [ax, ay, bx, by] : [bx, by, ax, ay];
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.lineTo(ex + dx, ey + dy);
        ctx.lineTo(sx + dx, sy + dy);
        ctx.closePath();
      }
    }
    ctx.fillStyle = "#8395aa45";
    ctx.fill();
  } else {
    ctx.fillStyle = "#52657e60";
    ctx.fillRect(-430, -430, 860, 860);
  }

  for (const building of data.buildings) {
    path(building.footprint);
    ctx.closePath();
    ctx.fillStyle = building.height > 20 ? "#bbab8c" : "#d4c5a9";
    ctx.fill();
    ctx.strokeStyle = "#a7987b70";
    ctx.lineWidth = .6;
    ctx.stroke();
  }

  function highlight(route, color, width, dash = []) {
    path(route.nodes.map((index) => data.nodes[index]));
    ctx.lineWidth = width + 3;
    ctx.strokeStyle = "#fffcf1";
    ctx.stroke();
    ctx.setLineDash(dash);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (preferred && short) {
    highlight(preferred, color, 8);
    path(short.nodes.map((index) => data.nodes[index]));
    ctx.setLineDash([8, 9]);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#7046a3";
    ctx.stroke();
    ctx.setLineDash([]);
    for (const [index, label] of [[short.nodes[0], "A"], [short.nodes.at(-1), "B"]]) {
      const [x, y] = data.nodes[index];
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.fillStyle = "#123f35";
      ctx.fill();
      ctx.fillStyle = "white";
      ctx.font = "bold 13px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x, y);
    }
  }
}
