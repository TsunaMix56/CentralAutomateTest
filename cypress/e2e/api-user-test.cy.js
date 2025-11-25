// เทสพื้นฐานสำหรับ API ผู้ใช้: ดึงข้อมูล User ID = 1 แบบง่ายที่สุด
// จุดประสงค์: ตรวจสอบว่า API ตอบกลับ 200 และมีฟิลด์ id
// วิธีรัน: npx cypress run --spec "cypress/e2e/api-user-test.cy.js" หรือเปิด UI ด้วย npm run cypress:open

describe('Basic API User Test', () => {
  it('GET /api/users/1 ควรได้ 200 และมี id = 1', () => {
    // เรียก API (กำหนด baseUrl ไว้ใน cypress.config.js แล้ว)
    cy.request('/api/users/1').then((response) => {
      // ตรวจสอบสถานะสำเร็จ
      expect(response.status).to.eq(200)

      // ตรวจสอบว่า body เป็น object และมีฟิลด์ id
      expect(response.body).to.be.an('object')
      expect(response.body).to.have.property('id', 1)

      // แสดงข้อมูลเพื่อดูหน้าตา (debug)
      cy.log('User Data:', JSON.stringify(response.body))
    })
  })

  // เคส 2: ผู้ใช้ไม่พบ (ID = 999) - คาดหวังได้ 404 หรือ 200 แต่ไม่มี id
  it('GET /api/users/999 ผู้ใช้ไม่ควรมี (404 หรือ 200 แต่ไม่มี id)', () => {
    cy.request({ url: '/api/users/999', failOnStatusCode: false }).then((response) => {
      // ยอมรับได้สองกรณี: 404 (Not Found) หรือ 200 แต่ไม่มี property id
      if (response.status === 404) {
        expect(response.status).to.eq(404)
        cy.log('ได้ 404 ตามคาด: ไม่พบผู้ใช้ 999')
      } else {
        // ถ้าเป็น 200 ตรวจสอบว่าไม่มี id ตรงกับ 999
        expect(response.status).to.eq(200)
        expect(response.body).to.not.have.property('id', 999)
        cy.log('API คืน 200 แต่ไม่มี id=999 (ถือว่าไม่พบ)')
      }
    })
  })

  // เคส 3: ไม่ส่งไอดี (GET /api/users/) ควรได้ลิสต์ผู้ใช้ (array)
  it('GET /api/users/ (ไม่มีไอดี) ควรได้ลิสต์ผู้ใช้เป็น array', () => {
    cy.request('/api/users/').then((response) => {
      expect(response.status).to.eq(200)
      // ตรวจสอบว่าเป็น array (กรณี API ออกแบบให้ส่ง list)
      expect(response.body).to.be.an('array')
      // ถ้ามีข้อมูล ตรวจสอบโครงสร้างเบื้องต้น
      if (response.body.length > 0) {
        expect(response.body[0]).to.have.property('id')
      }
      cy.log(`จำนวนผู้ใช้ที่ได้รับ: ${response.body.length}`)
    })
  })

  // เคส 4: ส่งไอดีไม่ถูกต้องเป็นตัวอักษร (abc) คาดหวัง 400 หรือ 404
  it('GET /api/users/abc ไอดีไม่ถูกต้อง ควรได้ 400 หรือ 404', () => {
    cy.request({ url: '/api/users/abc', failOnStatusCode: false }).then((response) => {
      expect([400, 404]).to.include(response.status)
      cy.log(`สถานะที่ได้รับสำหรับ abc: ${response.status}`)
    })
  })

  // เคส 5: ส่งไอดี = 0 (อาจไม่ถูกต้อง) คาดหวังไม่ใช่ 200 หรือไม่มีข้อมูลผู้ใช้
  it('GET /api/users/0 ไอดีไม่สมเหตุสมผล', () => {
    cy.request({ url: '/api/users/0', failOnStatusCode: false }).then((response) => {
      // ถ้า API ออกแบบให้เป็น invalid ควรได้ 400/404; ถ้าได้ 200 ให้ตรวจสอบว่าไม่ใช่ user ปกติ
      if ([400,404].includes(response.status)) {
        expect([400,404]).to.include(response.status)
        cy.log(`สถานะผิดคาดตามดีไซน์สำหรับ id=0: ${response.status}`)
      } else {
        expect(response.status).to.eq(200)
        // ไม่ควรมี id = 0
        if (response.body && typeof response.body === 'object') {
          expect(response.body).to.not.have.property('id', 0)
        }
        cy.log('API คืน 200 สำหรับ id=0 แต่ไม่ได้บอกว่าเป็นผู้ใช้จริง')
      }
    })
  })

  // เคส 6: ตรวจสอบ Response Time ผู้ใช้ที่มีอยู่ (id=1) ไม่เกิน 1000ms
  it('Performance: GET /api/users/1 ใช้เวลาไม่เกิน 1000ms', () => {
    const start = Date.now()
    cy.request('/api/users/1').then((response) => {
      const duration = Date.now() - start
      expect(response.status).to.eq(200)
      expect(duration).to.be.lessThan(1000)
      cy.log(`response time = ${duration}ms`)
    })
  })
})
