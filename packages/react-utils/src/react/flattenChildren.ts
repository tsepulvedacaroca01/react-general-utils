import React from 'react';

/**
 * Aplana `children` en una lista de elementos React válidos, desenvolviendo `React.Fragment`
 * a cualquier profundidad y descartando `null`, `false` o texto plano. Cada elemento recibe
 * una `key` estable derivada de su ruta en el árbol.
 */
export default function flattenChildren(
  children: React.ReactNode,
  keyPrefix = '',
): React.ReactElement[] {
  return React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement(child)) return [];

    const key = `${keyPrefix}${String(child.key)}`;
    if (child.type === React.Fragment) {
      const { children: nested } = child.props as { children?: React.ReactNode };

      return flattenChildren(nested, `${key}/`);
    }

    return [React.cloneElement(child, { key })];
  });
}
