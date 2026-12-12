export const contributionsQuery = /* GraphQL */ `
  query Calendar($username: String!, $from: DateTime, $to: DateTime) {
    rateLimit {
      cost
      remaining
      resetAt
    }
    user(login: $username) {
      login
      name
      avatarUrl
      contributionsCollection(from: $from, to: $to) {
        restrictedContributionsCount
        contributionCalendar {
          totalContributions
          weeks {
            firstDay
            contributionDays {
              date
              weekday
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }
`;
