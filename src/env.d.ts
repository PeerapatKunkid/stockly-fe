// type ของตัวแปรใน .env.local (Vite ใส่ให้ผ่าน import.meta.env เฉพาะตัวที่ขึ้นต้นด้วย VITE_)
interface ImportMetaEnv {
  readonly VITE_PROMPTPAY_ID?: string;
  readonly VITE_PROMPTPAY_NAME?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
