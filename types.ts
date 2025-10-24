
export interface SubTopic {
  id: string;
  title: string;
  prompt: string;
}

export interface Topic {
  id: string;
  title: string;
  subTopics: SubTopic[];
}
