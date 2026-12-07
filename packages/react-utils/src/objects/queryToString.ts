type QueryNode = string | Record<string, QueryNode[]>;

/** Serializes a nested field selector array (`['id', { user: ['name'] }]`) into `{id, user{name}}`. */
function queryToString(query: QueryNode[]): string {
  if (query.length === 0) return '{}';

  let queryString = '{';

  for (const key of query) {
    if (typeof key === 'string') {
      queryString += `${key}, `;
    } else {
      for (const k of Object.keys(key)) {
        queryString += `${k}${queryToString(key[k])}, `;
      }
    }
  }

  queryString = `${queryString.substring(0, queryString.length - 2)}}`;

  return queryString;
}

export default queryToString;
