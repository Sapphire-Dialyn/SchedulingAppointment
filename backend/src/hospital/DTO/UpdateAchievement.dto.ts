import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";

export class UpdateAchievementHospital {
    @ApiProperty({ example: 'Bệnh viện đạt chuẩn quốc tế' })
    @IsString()
    title: string | undefined;

    @ApiProperty({ example: 'Bệnh viện đạt chuẩn quốc tế được tổ chức .... chứng nhận với thành tựu ....' })
    @IsString()
    description: string | undefined;

    @ApiProperty({ example: '2024-12-15' })
    dateAchieved: Date | undefined;
}