export function propsToObject(properties = []) {
  return Object.fromEntries(
    properties.map((property) => {
      let value = property.value;
      if (typeof value === "string" && /^[\[{]/.test(value.trim())) {
        try { value = JSON.parse(value); } catch { /* Ordinary strings are preserved. */ }
      }
      return [property.name, value];
    }),
  );
}

export async function loadTiledMap(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`No se pudo cargar el mapa: ${path}`);
  }

  const map = await response.json();
  const tileSize = map.tilewidth || 32;
  const solid = [];
  const oneway = [];
  const objects = {};
  const tileLayers = [];

  for (const layer of map.layers || []) {
    if (layer.type === "tilelayer") {
      tileLayers.push({
        name: layer.name,
        width: layer.width,
        height: layer.height,
        data: layer.data || [],
      });
      const target = layer.name === "solid"
        ? solid
        : layer.name === "oneway"
          ? oneway
          : null;

      if (target) {
        for (let row = 0; row < layer.height; row += 1) {
          let start = -1;
          for (let column = 0; column <= layer.width; column += 1) {
            const filled = column < layer.width
              && Boolean(layer.data[row * layer.width + column]);
            if (filled && start < 0) start = column;
            if (!filled && start >= 0) {
              target.push({
                x: start * tileSize,
                y: row * tileSize,
                width: (column - start) * tileSize,
                height: tileSize,
                kind: layer.name,
              });
              start = -1;
            }
          }
        }
      }
    }

    if (layer.type === "objectgroup") {
      objects[layer.name] = (layer.objects || []).map((object) => ({
        id: object.name || String(object.id),
        x: object.x,
        y: object.y,
        width: object.width || 0,
        height: object.height || 0,
        point: object.point || false,
        properties: propsToObject(object.properties),
      }));
    }
  }

  return {
    map,
    width: map.width * tileSize,
    height: map.height * tileSize,
    tileSize,
    solid,
    oneway,
    tileLayers,
    objects,
  };
}
