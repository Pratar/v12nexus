// tests/fixtures/testData.ts
import { Contribution, ContributionType, User, Proposal, Vote, KnowledgeItem, LearningPath } from '../../src/shared/types';

/**
 * Test Data Fixtures for V12 Nexus Testing
 * Provides consistent test data for all test scenarios
 */

export interface TestUser extends User {
  password: string;
}

export interface TestContribution extends Contribution {
  expectedValidationScore: number;
  expectedReputationGain: number;
}

export interface TestProposal extends Proposal {
  expectedVotes: number;
  expectedOutcome: 'approved' | 'rejected';
}

/**
 * Create a test database instance
 */
export async function createTestDatabase(): Promise<any> {
  return {
    contributions: new Map(),
    users: new Map(),
    proposals: new Map(),
    votes: new Map(),
    knowledgeItems: new Map(),
    learningPaths: new Map(),
    close: async () => {
      // Cleanup test database
    }
  };
}

/**
 * Create a test user
 */
export async function createTestUser(
  testDb: any,
  userData: Partial<TestUser> = {}
): Promise<TestUser> {
  const userId = `test-user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const user: TestUser = {
    id: userId,
    name: userData.name || 'Test User',
    email: userData.email || `test-${userId}@example.com`,
    password: userData.password || 'testpassword123',
    walletAddress: userData.walletAddress || `0x${userId.padStart(40, '0')}`,
    reputationScore: userData.reputationScore || 0,
    reputationLevel: userData.reputationLevel || 'SEEDLING',
    createdAt: userData.createdAt || new Date(),
    updatedAt: userData.updatedAt || new Date(),
    isActive: userData.isActive !== undefined ? userData.isActive : true,
    profile: userData.profile || {
      bio: 'Test user bio',
      avatar: 'https://example.com/avatar.jpg',
      skills: ['TypeScript', 'React', 'Node.js'],
      location: 'Test City',
      website: 'https://example.com'
    }
  };
  
  testDb.users.set(userId, user);
  return user;
}

/**
 * Create a test contribution
 */
export async function createTestContribution(
  testDb: any,
  contributionData: Partial<TestContribution> = {}
): Promise<TestContribution> {
  const contributionId = `test-contrib-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const contribution: TestContribution = {
    id: contributionId,
    userId: contributionData.userId || 'test-user-1',
    type: contributionData.type || ContributionType.CODE,
    title: contributionData.title || 'Test Contribution',
    description: contributionData.description || 'A test contribution for testing purposes',
    content: contributionData.content || 'function test() { return true; }',
    value: contributionData.value || 50,
    status: contributionData.status || 'submitted',
    createdAt: contributionData.createdAt || new Date(),
    updatedAt: contributionData.updatedAt || new Date(),
    expectedValidationScore: contributionData.expectedValidationScore || 0.9,
    expectedReputationGain: contributionData.expectedReputationGain || 45
  };
  
  testDb.contributions.set(contributionId, contribution);
  return contribution;
}

/**
 * Create a test proposal
 */
export async function createTestProposal(
  testDb: any,
  proposalData: Partial<TestProposal> = {}
): Promise<TestProposal> {
  const proposalId = `test-proposal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const proposal: TestProposal = {
    id: proposalId,
    title: proposalData.title || 'Test Proposal',
    description: proposalData.description || 'A test proposal for testing purposes',
    type: proposalData.type || 'SYSTEM_PARAMETER',
    proposerId: proposalData.proposerId || 'test-user-1',
    status: proposalData.status || 'ACTIVE',
    createdAt: proposalData.createdAt || new Date(),
    updatedAt: proposalData.updatedAt || new Date(),
    votingStartAt: proposalData.votingStartAt || new Date(),
    votingEndAt: proposalData.votingEndAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    parameters: proposalData.parameters || {},
    expectedVotes: proposalData.expectedVotes || 100,
    expectedOutcome: proposalData.expectedOutcome || 'approved'
  };
  
  testDb.proposals.set(proposalId, proposal);
  return proposal;
}

/**
 * Create a test vote
 */
export async function createTestVote(
  testDb: any,
  voteData: Partial<Vote> = {}
): Promise<Vote> {
  const voteId = `test-vote-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const vote: Vote = {
    id: voteId,
    proposalId: voteData.proposalId || 'test-proposal-1',
    voterId: voteData.voterId || 'test-user-1',
    choice: voteData.choice || 'yes',
    weight: voteData.weight || 100,
    createdAt: voteData.createdAt || new Date(),
    comments: voteData.comments || 'Test vote comment'
  };
  
  testDb.votes.set(voteId, vote);
  return vote;
}

/**
 * Create a test knowledge item
 */
export async function createTestKnowledgeItem(
  testDb: any,
  knowledgeData: Partial<KnowledgeItem> = {}
): Promise<KnowledgeItem> {
  const knowledgeId = `test-knowledge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const knowledgeItem: KnowledgeItem = {
    id: knowledgeId,
    title: knowledgeData.title || 'Test Knowledge Item',
    description: knowledgeData.description || 'A test knowledge item for testing purposes',
    type: knowledgeData.type || 'TUTORIAL',
    status: knowledgeData.status || 'DRAFT',
    difficulty: knowledgeData.difficulty || 'INTERMEDIATE',
    authorId: knowledgeData.authorId || 'test-user-1',
    content: knowledgeData.content || 'Test knowledge content...',
    tags: knowledgeData.tags || ['test', 'tutorial'],
    prerequisites: knowledgeData.prerequisites || [],
    estimatedDuration: knowledgeData.estimatedDuration || 30,
    rating: knowledgeData.rating || 0,
    viewCount: knowledgeData.viewCount || 0,
    completionCount: knowledgeData.completionCount || 0,
    createdAt: knowledgeData.createdAt || new Date(),
    updatedAt: knowledgeData.updatedAt || new Date()
  };
  
  testDb.knowledgeItems.set(knowledgeId, knowledgeItem);
  return knowledgeItem;
}

/**
 * Create a test learning path
 */
export async function createTestLearningPath(
  testDb: any,
  pathData: Partial<LearningPath> = {}
): Promise<LearningPath> {
  const pathId = `test-path-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const learningPath: LearningPath = {
    id: pathId,
    title: pathData.title || 'Test Learning Path',
    description: pathData.description || 'A test learning path for testing purposes',
    items: pathData.items || ['test-knowledge-1', 'test-knowledge-2'],
    difficulty: pathData.difficulty || 'INTERMEDIATE',
    estimatedDuration: pathData.estimatedDuration || 120,
    authorId: pathData.authorId || 'test-user-1',
    tags: pathData.tags || ['test', 'learning-path'],
    rating: pathData.rating || 0,
    enrollmentCount: pathData.enrollmentCount || 0,
    completionCount: pathData.completionCount || 0,
    createdAt: pathData.createdAt || new Date(),
    updatedAt: pathData.updatedAt || new Date()
  };
  
  testDb.learningPaths.set(pathId, learningPath);
  return learningPath;
}

/**
 * Create multiple test users
 */
export async function createMultipleTestUsers(
  testDb: any,
  count: number,
  baseData: Partial<TestUser> = {}
): Promise<TestUser[]> {
  const users: TestUser[] = [];
  
  for (let i = 0; i < count; i++) {
    const user = await createTestUser(testDb, {
      ...baseData,
      name: baseData.name || `Test User ${i + 1}`,
      email: baseData.email || `test-user-${i + 1}@example.com`,
      walletAddress: baseData.walletAddress || `0x${(i + 1).toString().padStart(40, '0')}`
    });
    users.push(user);
  }
  
  return users;
}

/**
 * Create multiple test contributions
 */
export async function createMultipleTestContributions(
  testDb: any,
  count: number,
  userId: string,
  baseData: Partial<TestContribution> = {}
): Promise<TestContribution[]> {
  const contributions: TestContribution[] = [];
  
  for (let i = 0; i < count; i++) {
    const contribution = await createTestContribution(testDb, {
      ...baseData,
      userId,
      title: baseData.title || `Test Contribution ${i + 1}`,
      description: baseData.description || `Test contribution ${i + 1} description`,
      content: baseData.content || `function test${i + 1}() { return ${i + 1}; }`,
      value: baseData.value || 25
    });
    contributions.push(contribution);
  }
  
  return contributions;
}

/**
 * Create test data for complete workflow testing
 */
export async function createCompleteWorkflowTestData(testDb: any): Promise<{
  users: TestUser[];
  contributions: TestContribution[];
  proposals: TestProposal[];
  knowledgeItems: KnowledgeItem[];
  learningPaths: LearningPath[];
}> {
  // Create test users
  const users = await createMultipleTestUsers(testDb, 10);
  
  // Create test contributions for each user
  const contributions: TestContribution[] = [];
  for (const user of users) {
    const userContributions = await createMultipleTestContributions(testDb, 5, user.id);
    contributions.push(...userContributions);
  }
  
  // Create test proposals
  const proposals: TestProposal[] = [];
  for (let i = 0; i < 5; i++) {
    const proposal = await createTestProposal(testDb, {
      proposerId: users[i].id,
      title: `Test Proposal ${i + 1}`,
      description: `Test proposal ${i + 1} description`
    });
    proposals.push(proposal);
  }
  
  // Create test knowledge items
  const knowledgeItems: KnowledgeItem[] = [];
  for (let i = 0; i < 10; i++) {
    const knowledgeItem = await createTestKnowledgeItem(testDb, {
      authorId: users[i % users.length].id,
      title: `Test Knowledge Item ${i + 1}`,
      description: `Test knowledge item ${i + 1} description`
    });
    knowledgeItems.push(knowledgeItem);
  }
  
  // Create test learning paths
  const learningPaths: LearningPath[] = [];
  for (let i = 0; i < 3; i++) {
    const learningPath = await createTestLearningPath(testDb, {
      authorId: users[i].id,
      title: `Test Learning Path ${i + 1}`,
      description: `Test learning path ${i + 1} description`,
      items: knowledgeItems.slice(i * 3, (i + 1) * 3).map(item => item.id)
    });
    learningPaths.push(learningPath);
  }
  
  return {
    users,
    contributions,
    proposals,
    knowledgeItems,
    learningPaths
  };
}

/**
 * Create test data for performance testing
 */
export async function createPerformanceTestData(testDb: any): Promise<{
  users: TestUser[];
  contributions: TestContribution[];
}> {
  // Create 1000 users for performance testing
  const users = await createMultipleTestUsers(testDb, 1000);
  
  // Create 5000 contributions for performance testing
  const contributions: TestContribution[] = [];
  for (let i = 0; i < 5000; i++) {
    const user = users[i % users.length];
    const contribution = await createTestContribution(testDb, {
      userId: user.id,
      title: `Performance Test Contribution ${i + 1}`,
      description: `Performance test contribution ${i + 1}`,
      content: `function perf${i + 1}() { return ${i + 1}; }`,
      value: Math.floor(Math.random() * 100) + 10,
      expectedValidationScore: Math.random() * 0.4 + 0.6 // 0.6-1.0
    });
    contributions.push(contribution);
  }
  
  return { users, contributions };
}

/**
 * Create test data for load testing
 */
export async function createLoadTestData(testDb: any): Promise<{
  users: TestUser[];
  contributions: TestContribution[];
  proposals: TestProposal[];
}> {
  // Create 10000 users for load testing
  const users = await createMultipleTestUsers(testDb, 10000);
  
  // Create 50000 contributions for load testing
  const contributions: TestContribution[] = [];
  for (let i = 0; i < 50000; i++) {
    const user = users[i % users.length];
    const contribution = await createTestContribution(testDb, {
      userId: user.id,
      title: `Load Test Contribution ${i + 1}`,
      description: `Load test contribution ${i + 1}`,
      content: `function load${i + 1}() { return ${i + 1}; }`,
      value: Math.floor(Math.random() * 50) + 10,
      expectedValidationScore: Math.random() * 0.3 + 0.7 // 0.7-1.0
    });
    contributions.push(contribution);
  }
  
  // Create 1000 proposals for load testing
  const proposals: TestProposal[] = [];
  for (let i = 0; i < 1000; i++) {
    const user = users[i % users.length];
    const proposal = await createTestProposal(testDb, {
      proposerId: user.id,
      title: `Load Test Proposal ${i + 1}`,
      description: `Load test proposal ${i + 1}`,
      expectedVotes: Math.floor(Math.random() * 1000) + 100
    });
    proposals.push(proposal);
  }
  
  return { users, contributions, proposals };
}

/**
 * Create test data for integration testing
 */
export async function createIntegrationTestData(testDb: any): Promise<{
  users: TestUser[];
  contributions: TestContribution[];
  proposals: TestProposal[];
  votes: Vote[];
}> {
  // Create 100 users for integration testing
  const users = await createMultipleTestUsers(testDb, 100);
  
  // Create 500 contributions for integration testing
  const contributions: TestContribution[] = [];
  for (let i = 0; i < 500; i++) {
    const user = users[i % users.length];
    const contribution = await createTestContribution(testDb, {
      userId: user.id,
      title: `Integration Test Contribution ${i + 1}`,
      description: `Integration test contribution ${i + 1}`,
      content: `function integration${i + 1}() { return ${i + 1}; }`,
      value: Math.floor(Math.random() * 100) + 20,
      expectedValidationScore: Math.random() * 0.2 + 0.8 // 0.8-1.0
    });
    contributions.push(contribution);
  }
  
  // Create 50 proposals for integration testing
  const proposals: TestProposal[] = [];
  for (let i = 0; i < 50; i++) {
    const user = users[i % users.length];
    const proposal = await createTestProposal(testDb, {
      proposerId: user.id,
      title: `Integration Test Proposal ${i + 1}`,
      description: `Integration test proposal ${i + 1}`,
      expectedVotes: Math.floor(Math.random() * 100) + 50
    });
    proposals.push(proposal);
  }
  
  // Create votes for proposals
  const votes: Vote[] = [];
  for (const proposal of proposals) {
    const voteCount = Math.floor(Math.random() * 50) + 10;
    for (let i = 0; i < voteCount; i++) {
      const user = users[i % users.length];
      const vote = await createTestVote(testDb, {
        proposalId: proposal.id,
        voterId: user.id,
        choice: Math.random() > 0.5 ? 'yes' : 'no',
        weight: Math.floor(Math.random() * 100) + 10
      });
      votes.push(vote);
    }
  }
  
  return { users, contributions, proposals, votes };
}

/**
 * Clean up test data
 */
export async function cleanupTestData(testDb: any): Promise<void> {
  testDb.contributions.clear();
  testDb.users.clear();
  testDb.proposals.clear();
  testDb.votes.clear();
  testDb.knowledgeItems.clear();
  testDb.learningPaths.clear();
}

/**
 * Get test data statistics
 */
export function getTestDataStatistics(testDb: any): {
  userCount: number;
  contributionCount: number;
  proposalCount: number;
  voteCount: number;
  knowledgeItemCount: number;
  learningPathCount: number;
} {
  return {
    userCount: testDb.users.size,
    contributionCount: testDb.contributions.size,
    proposalCount: testDb.proposals.size,
    voteCount: testDb.votes.size,
    knowledgeItemCount: testDb.knowledgeItems.size,
    learningPathCount: testDb.learningPaths.size
  };
}