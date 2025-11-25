# Cypress Basic Test Project

โปรเจกต์ทดสอบอัตโนมัติด้วย Cypress สำหรับผู้เริ่มต้น

## การติดตั้ง

ติดตั้ง dependencies:
```bash
npm install
```

## วิธีการรันเทส

### เปิด Cypress Test Runner (โหมดมี UI)
```bash
npm run cypress:open
```

### รันเทสแบบ Headless (ใน Terminal)
```bash
npm run cypress:run
```

หรือ
```bash
npm test
```

## ไฟล์เทสที่มีในโปรเจกต์

1. **basic-test.cy.js** - การทดสอบพื้นฐาน เช่น การเข้าเว็บ, การคลิก, การกรอกฟอร์ม
2. **google-search.cy.js** - ตัวอย่างการค้นหาใน Google
3. **form-test.cy.js** - การทดสอบฟอร์มต่างๆ เช่น input, checkbox, radio, dropdown

## คำสั่งพื้นฐานของ Cypress

- `cy.visit(url)` - เปิดเว็บไซต์
- `cy.get(selector)` - เลือก element
- `cy.contains(text)` - หา element ที่มีข้อความ
- `cy.click()` - คลิก element
- `cy.type(text)` - พิมพ์ข้อความ
- `cy.should()` - ตรวจสอบผลลัพธ์

## เริ่มต้นเขียนเทสเอง

1. สร้างไฟล์ใหม่ใน folder `cypress/e2e/`
2. ตั้งชื่อไฟล์แบบ `ชื่อของคุณ.cy.js`
3. เขียน describe และ it blocks
4. รันเทสด้วย `npm run cypress:open`

Happy Testing! 🚀
