function isValidSlug(str: string): boolean {
  const regexExp = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  return regexExp.test(str);
}

export default isValidSlug;
