import { Controller, Get, Param, Query } from "@nestjs/common";
import { SchoolsService } from "./schools.service";

@Controller("schools")
export class SchoolsController {
  constructor(private schoolsService: SchoolsService) {}

  @Get("provinces")
  async getProvinces() {
    return this.schoolsService.getProvinces();
  }

  @Get("districts")
  async getDistricts(@Query("provinceId") provinceId?: string) {
    return this.schoolsService.getDistricts(provinceId);
  }

  @Get("search")
  async searchSchools(
    @Query("q") search: string,
    @Query("province") province?: string,
  ) {
    return this.schoolsService.searchSchools(search, province);
  }

  @Get(":id")
  async findSchoolById(@Param("id") id: string) {
    return this.schoolsService.findSchoolById(id);
  }
}
