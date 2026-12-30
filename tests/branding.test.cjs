const {test}=require('node:test'),assert=require('node:assert/strict');
const branding=()=>import('../supabase/functions/ndh-api/branding.mjs');
test('branding accepts only bounded image slots and explicit public consent',async()=>{
  const {checkBranding}=await branding();
  const fixture={revision:0,logo:'data:image/png;base64,iVBORw0KGgo=',office:'',landscape:'',publicConsent:true};
  assert.equal(checkBranding(fixture).logo,fixture.logo);
  assert.throws(()=>checkBranding({...fixture,logo:'data:image/svg+xml;base64,PHN2Zz4='}),/Chỉ chấp nhận/);
  assert.throws(()=>checkBranding({...fixture,office:'data:image/jpeg;base64,'+'A'.repeat(400000)}),/giới hạn/);
  assert.throws(()=>checkBranding({...fixture,publicConsent:false}),/công khai/);
});
test('only active administrators may update branding, public projection excludes metadata',async()=>{
  const {publicBrand,requireBrandAdmin}=await branding();
  requireBrandAdmin({role:'admin',active:true});
  for(const role of ['editor','unit','leader','viewer']) assert.throws(()=>requireBrandAdmin({role,active:true}),/Chỉ tài khoản quản trị/);
  assert.throws(()=>requireBrandAdmin({role:'admin',active:false}));
  assert.deepEqual(publicBrand({revision:3,logo:'',office:'',landscape:'',updated_by:'secret'}),{revision:3,logo:'',office:'',landscape:''});
});
