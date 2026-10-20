import { ApiKeyModel } from '../models/apiKey.model.js';

export async function seedDefaultAdminKey(defaultKey: string): Promise<void> {
  const existingAdmin = await ApiKeyModel.findOne({ scope: 'admin' });
  if (!existingAdmin) {
    await ApiKeyModel.create({
      apiKey: defaultKey,
      scope: 'admin',
    });
  }
}
