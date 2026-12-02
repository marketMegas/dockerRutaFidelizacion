(function () {
  try {
    if (!localStorage.getItem('fid_cliente_token')) document.body.classList.add('login-inicial');
  } catch (e) {}
})();
