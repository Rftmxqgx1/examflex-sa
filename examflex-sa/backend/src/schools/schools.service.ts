import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Province } from "./entities/province.entity";
import { District } from "./entities/district.entity";
import { School } from "./entities/school.entity";

@Injectable()
export class SchoolsService {
  constructor(
    @InjectRepository(Province)
    private provinceRepository: Repository<Province>,
    @InjectRepository(District)
    private districtRepository: Repository<District>,
    @InjectRepository(School)
    private schoolRepository: Repository<School>,
  ) {}

  async getProvinces() {
    return this.provinceRepository.find();
  }

  async getDistricts(provinceId?: string) {
    const query = this.districtRepository.createQueryBuilder("d");
    if (provinceId) {
      query.where("d.province_id = :provinceId", { provinceId });
    }
    return query.getMany();
  }

  async searchSchools(search: string, province?: string) {
    const query = this.schoolRepository
      .createQueryBuilder("s")
      .where("s.name ILIKE :search", { search: `%${search}%` })
      .orWhere("s.emis_number = :emis", { emis: search });

    if (province) {
      query.andWhere("s.province_id = :province", { province });
    }

    return query.take(20).getMany();
  }

  async findSchoolById(id: string) {
    return this.schoolRepository.findOne({
      where: { id },
      relations: ["province", "district"],
    });
  }
}
