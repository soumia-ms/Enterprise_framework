import { faker } from '@faker-js/faker';
import { DateHelper } from '../utils/date.helper.js';

export class UserFactory {
  static createRandomEmployee() {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const employeeId = faker.string.numeric(6);

    return {
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`,
      employeeId,
      email: faker.internet.email({ firstName, lastName }).toLowerCase(),
      dateOfBirth: DateHelper.getPastDate(365 * 30),
      joiningDate: DateHelper.getPastDate(30),
    };
  }

  static createSeededEmployee(seed = 12345) {
    faker.seed(seed);
    const employee = this.createRandomEmployee();
    faker.seed();
    return employee;
  }
}
