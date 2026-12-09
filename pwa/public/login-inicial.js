(function () {
  try {
    if (!localStorage.getItem('fid_cliente_token')) {
      var d = document.documentElement;
      d.classList.add('login-inicial');
      document.body.classList.add('login-inicial');
      d.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      d.dataset.loginLock = '1';
    }
  } catch (e) {}
})();
