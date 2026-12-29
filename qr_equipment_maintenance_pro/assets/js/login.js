/* Xác thực minh họa cho phiên bản HTML chạy trực tiếp. Không dùng làm bảo mật production. */
(() => {
 const accounts={admin:{password:"admin123",role:"admin"},ktv_an:{password:"ktv123",role:"technician"}};
 document.addEventListener("DOMContentLoaded",()=>{
  const screen=document.getElementById("loginScreen"),form=document.getElementById("loginForm");
  const username=document.getElementById("loginUsername"),password=document.getElementById("loginPassword");
  const error=document.getElementById("loginError"),logout=document.getElementById("btnLogout");
  if(!screen||!form)return;
  const showLogin=()=>{sessionStorage.removeItem("qr_cmms_login");screen.classList.remove("d-none");password.value="";error.classList.add("d-none");username.focus();};
  const saved=sessionStorage.getItem("qr_cmms_login");
  if(saved==="admin"||saved==="technician"){screen.classList.add("d-none");if(window.CMMS)window.CMMS.setRole(saved);}
  else screen.classList.remove("d-none");
  form.addEventListener("submit",e=>{
   e.preventDefault();const account=accounts[username.value.trim()];
   if(!account||account.password!==password.value){error.textContent="Tên đăng nhập hoặc mật khẩu không chính xác.";error.classList.remove("d-none");password.focus();return;}
   sessionStorage.setItem("qr_cmms_login",account.role);
   if(window.CMMS)window.CMMS.setRole(account.role);
   screen.classList.add("d-none");error.classList.add("d-none");
  });
  if(logout)logout.addEventListener("click",showLogin);
 });
})();
