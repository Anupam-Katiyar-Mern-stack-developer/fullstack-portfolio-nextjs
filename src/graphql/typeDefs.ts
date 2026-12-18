export const typeDefs = /* GraphQL */ `
  type Profile {
    id: ID!
    fullName: String!
    headline: String!
    subHeadline: String!
    bio: String!
    avatarUrl: String
    resumeUrl: String
    location: String
    email: String!
    skills: [String!]!
    githubUrl: String
    linkedinUrl: String
    twitterUrl: String
  }

  type Experience {
    id: ID!
    role: String!
    company: String!
    location: String
    startDate: String!
    endDate: String
    isCurrent: Boolean!
    description: [String!]!
    techStack: [String!]!
    order: Int!
  }

  type Project {
    id: ID!
    title: String!
    slug: String!
    summary: String!
    imageUrl: String
    liveUrl: String
    githubUrl: String
    techStack: [String!]!
    featured: Boolean!
    order: Int!
  }

  type Education {
    id: ID!
    degree: String!
    institution: String!
    location: String
    startYear: String!
    endYear: String!
    score: String
    order: Int!
  }

  type ContactMessage {
    id: ID!
    name: String!
    email: String!
    subject: String
    message: String!
    isRead: Boolean!
    createdAt: String!
  }

  input ProfileInput {
    fullName: String!
    headline: String!
    subHeadline: String!
    bio: String!
    avatarUrl: String
    resumeUrl: String
    location: String
    email: String!
    skills: [String!]!
    githubUrl: String
    linkedinUrl: String
    twitterUrl: String
  }

  input ExperienceInput {
    role: String!
    company: String!
    location: String
    startDate: String!
    endDate: String
    isCurrent: Boolean
    description: [String!]!
    techStack: [String!]!
    order: Int
  }

  input ProjectInput {
    title: String!
    slug: String!
    summary: String!
    imageUrl: String
    liveUrl: String
    githubUrl: String
    techStack: [String!]!
    featured: Boolean
    order: Int
  }

  input EducationInput {
    degree: String!
    institution: String!
    location: String
    startYear: String!
    endYear: String!
    score: String
    order: Int
  }

  input ContactInput {
    name: String!
    email: String!
    subject: String
    message: String!
  }

  type Query {
    profile: Profile
    experiences: [Experience!]!
    projects: [Project!]!
    educations: [Education!]!
    messages: [ContactMessage!]!
  }

  type Mutation {
    upsertProfile(input: ProfileInput!): Profile!

    createExperience(input: ExperienceInput!): Experience!
    updateExperience(id: ID!, input: ExperienceInput!): Experience!
    deleteExperience(id: ID!): Boolean!

    createProject(input: ProjectInput!): Project!
    updateProject(id: ID!, input: ProjectInput!): Project!Boolean!

    createEducation(input: EducationInput!): Education!
    updateEducation(id: ID!, input: EducationInput!): Education!
    deleteEducation(id: ID!): Boolean!

    sendContactMessage(input: ContactInput!): ContactMessage!
    markMessageRead(id: ID!): ContactMessage!
    deleteMessage(id: ID!): Boolean! # <-- sirf YE NAYI LINE add hui hai
  }
`;