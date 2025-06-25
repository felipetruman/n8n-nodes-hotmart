/**
 * Setup para jest-extended
 * 
 * Adiciona matchers mais poderosos ao Jest
 */

import 'jest-extended';

// O jest-extended adiciona automaticamente os seguintes matchers úteis:
// - toBeEmpty()
// - toBeOneOf([values])
// - toContainAllEntries([[key, value], ...])
// - toContainAnyEntries([[key, value], ...]) 
// - toBeWithin(start, end)
// - toBePositive()
// - toBeNegative()
// - toBeEven()
// - toBeOdd()
// - toInclude(substring)
// - toIncludeMultiple([substrings])
// - toStartWith(prefix)
// - toEndWith(suffix)
// - toEqualCaseInsensitive(string)
// - toBeArray()
// - toBeArrayOfSize(size)
// - toIncludeAllMembers([members])
// - toIncludeAnyMembers([members])
// - toSatisfy(predicate)
// - toHaveBeenCalledBefore(mock)
// - toHaveBeenCalledAfter(mock)
// e muitos outros...