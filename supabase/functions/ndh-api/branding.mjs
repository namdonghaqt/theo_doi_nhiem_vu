import {must} from './policy.mjs';
export const BRAND_LIMITS={logo:240000,office:400000,landscape:400000};
export function checkBranding(body){
  must(body&&typeof body==='object'&&!Array.isArray(body)&&Number.isSafeInteger(body.revision)&&body.revision>=0,'Phiên bản ảnh nhận diện không hợp lệ.');
  const out={};
  for(const [key,max] of Object.entries(BRAND_LIMITS)){
    const v=body[key];
    must(typeof v==='string'&&v.length<=max,'Ảnh nhận diện vượt giới hạn hoặc sai định dạng.');
    if(v){
      const m=v.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/);
      must(m&&m[2].length%4===0,'Chỉ chấp nhận ảnh PNG, JPEG hoặc WebP đã mã hóa.');
      const prefix={png:'iVBORw0KGgo',jpeg:'/9j/',webp:'UklGR'}[m[1]];
      must(m[2].startsWith(prefix),'Nội dung ảnh không phù hợp định dạng.');
    }
    out[key]=v;
  }
  must(body.publicConsent===true,'Cần xác nhận ảnh được phép hiển thị công khai.');
  return out;
}
export function publicBrand(row){
  return {revision:row.revision,logo:row.logo,office:row.office,landscape:row.landscape};
}
export function requireBrandAdmin(p){must(p?.active===true&&p.role==='admin','Chỉ tài khoản quản trị được thay đổi ảnh nhận diện.',403);}
