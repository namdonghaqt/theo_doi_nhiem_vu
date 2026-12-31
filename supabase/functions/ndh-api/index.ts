Deno.serve((req: Request) => {
  const headers = {"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":"https://namdonghaqt.github.io","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Cache-Control":"no-store"};
  if(req.method==="OPTIONS") return new Response(null,{status:204,headers});
  return new Response(JSON.stringify({error:"Phiên bản cũ đã ngừng sử dụng. Mở lại https://namdonghaqt.github.io/theo_doi_nhiem_vu/ để dùng phiên bản 1.8."}),{status:410,headers});
});
