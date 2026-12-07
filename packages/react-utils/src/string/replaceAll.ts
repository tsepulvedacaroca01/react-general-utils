function replaceAll(input: string, search: string, replace: string): string {
  if (!input) return '';

  return input.split(search).join(replace);
}

export default replaceAll;
