const checkForTokenExpire = (code) => {
  if (code === 401) {
    return true;
  } else {
    return false;
  }
};

export { checkForTokenExpire };
