import { tagRepository } from './tag.repository';

export type TagWithUsage = {
  id: string;
  name: string;
  slug: string;
  postCount: number;
};

export const tagsService = {
  async listWithUsage(): Promise<TagWithUsage[]> {
    return tagRepository.findWithUsage();
  },
};
