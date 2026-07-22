import { PrismaClient } from '@prisma/client';
import hospitalsData from './seed_medical_facilities_34_provinces.json';

const prisma = new PrismaClient();

async function main() {
  console.log('Bắt đầu seed dữ liệu Hospital...');

  for (const item of hospitalsData) {
    const emailAlias = item.name
      .toLowerCase()
      .normalize('NFD') 
      .replace(/[\u0300-\u036f]/g, '') 
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]/g, ''); 

    await prisma.hospital.create({
      data: {
        name: item.name,
        province: item.province,
        formerProvince: item.former_province,
        address: item.address,
        phone: item.hotline, 
        type: item.type,
        description: `Bệnh viện ${item.name} uy tín, chất lượng cao tại ${item.province} (trước đây thuộc khu vực ${item.former_province}). Cung cấp các dịch vụ chăm sóc sức khoẻ tốt nhất cho cộng đồng.`,
        email: `contact@${emailAlias}.vn`,
        establishYear: 2000, 
        logo: `https://ui-avatars.com/api/?name=${emailAlias}&background=random&color=fff`,
        workScheduling: "Thứ 2 - Thứ 6: 07:00 - 16:30; Thứ 7: 07:30 - 11:30",
        verified: true,
        rating: +(Math.random() * (5 - 3.5) + 3.5).toFixed(1), 
        reviews: Math.floor(Math.random() * 500) + 10,
        totalBeds: Math.floor(Math.random() * 1000) + 100,
        totalNurses: Math.floor(Math.random() * 300) + 50,
      },
    });
  }

  console.log(`Đã seed thành công ${hospitalsData.length} bệnh viện vào database!`);
}

main()
  .catch((e) => {
    console.error('Lỗi trong quá trình seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });