import { Caregiver } from "../../database/models/Caregiver";
import { AppError } from "../../shared/utils/AppError";

export class CaregiverService {
  // Create
    static async create(userId: number, data: any) {
        const count = await Caregiver.count({
        where: { user_id: userId },
        });

        if (count >= 4) {
        throw new AppError("Maximum 4 caregivers allowed", 400);
        }

        return Caregiver.create({
        ...data,
        user_id: userId,
        });
    }

  // List
  static async list(userId: number) {
    return Caregiver.findAll({
      where: { user_id: userId },
      order: [["createdAt", "DESC"]],
    });
  }

  // Get Single
  static async getById(userId: number, id: string) {
    const caregiver = await Caregiver.findOne({
      where: { id, user_id: userId },
    });

    if (!caregiver) {
      throw new AppError("Caregiver not found", 404);
    }

    return caregiver;
  }

  // Update
  static async update(userId: number, id: string, data: any) {
    const caregiver = await this.getById(userId, id);
    return caregiver.update(data);
  }

  // Delete (Soft delete because paranoid true)
  static async delete(userId: number, id: string) {
    const caregiver = await this.getById(userId, id);
    await caregiver.destroy();
    return true;
  }
}