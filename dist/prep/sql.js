export default {
  "schema": "employees(emp_id, name, dept_id, manager_id, salary, hire_date)\ndepartments(dept_id, dept_name)\ncustomers(customer_id, name, city, signup_date)\norders(order_id, customer_id, order_date, amount, status)\norder_items(order_id, product_id, qty, price)\nproducts(product_id, name, category, price)",
  "practiceNote": "Uses the sample schema from the top plus these tables where a problem names them: person(id, email), salary(id, name, sex, salary), logins(user_id, login_date), events(user_id, event_type, ts). SQL is Postgres-flavored; portable notes are given where the syntax differs. Try each one before reading the solution.",
  "items": [
    {
      "id": "q1",
      "label": "Q1",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "DDL vs DML vs DQL vs DCL vs TCL?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "list",
          "text": "DDL defines structure: CREATE, ALTER, DROP, TRUNCATE"
        },
        {
          "type": "list",
          "text": "DML changes data: INSERT, UPDATE, DELETE, MERGE"
        },
        {
          "type": "list",
          "text": "DQL reads data: SELECT"
        },
        {
          "type": "list",
          "text": "DCL controls access: GRANT, REVOKE"
        },
        {
          "type": "list",
          "text": "TCL controls transactions: COMMIT, ROLLBACK, SAVEPOINT"
        }
      ]
    },
    {
      "id": "q2",
      "label": "Q2",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "DELETE vs TRUNCATE vs DROP?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "list",
          "text": "DELETE: removes rows one by one, supports WHERE, fires triggers, fully logged, keeps the identity counter."
        },
        {
          "type": "list",
          "text": "TRUNCATE: removes all rows fast, no WHERE, minimal logging, resets identity. Rollback works inside a transaction in Postgres and SQL Server, not in MySQL (implicit commit)."
        },
        {
          "type": "list",
          "text": "DROP: removes the table itself (structure, data, indexes, privileges)."
        }
      ]
    },
    {
      "id": "q3",
      "label": "Q3",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "WHERE vs HAVING?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "WHERE filters rows before grouping and cannot use aggregates. HAVING filters groups after aggregation. Filter in WHERE whenever possible; it shrinks the data before grouping."
        }
      ]
    },
    {
      "id": "q4",
      "label": "Q4",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "What is the logical order of query execution?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT (window functions run here) → DISTINCT → ORDER BY → LIMIT. That is why a column alias works in ORDER BY but not in WHERE."
        }
      ]
    },
    {
      "id": "q5",
      "label": "Q5",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "Primary key vs unique key?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Primary key: one per table, no NULLs, identifies the row (clustered by default in SQL Server and InnoDB). Unique key: many per table, allows NULL (Postgres/MySQL allow several NULLs; SQL Server allows one)."
        }
      ]
    },
    {
      "id": "q6",
      "label": "Q6",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "What is a foreign key?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "A column that references a primary or unique key in another table to enforce referential integrity. Delete/update actions: CASCADE, SET NULL, SET DEFAULT, RESTRICT / NO ACTION."
        }
      ]
    },
    {
      "id": "q7",
      "label": "Q7",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "Types of keys?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Super key (any column set that uniquely identifies a row), candidate key (minimal super key), primary key (the chosen candidate), alternate key (unchosen candidates), composite key (more than one column), surrogate key (system-generated, no business meaning), natural key (real-world value like email)."
        }
      ]
    },
    {
      "id": "q8",
      "label": "Q8",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "CHAR vs VARCHAR?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "CHAR(n) is fixed length and padded; VARCHAR(n) stores only the actual length plus a small overhead. Use CHAR for fixed codes (country code), VARCHAR for everything else."
        }
      ]
    },
    {
      "id": "q9",
      "label": "Q9",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "SQL vs MySQL vs RDBMS?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "SQL is the query language. An RDBMS is software that stores data in related tables and speaks SQL. MySQL, PostgreSQL, SQL Server and Oracle are RDBMSs."
        }
      ]
    },
    {
      "id": "q10",
      "label": "Q10",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "NULL vs 0 vs empty string?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "NULL means unknown or missing. 0 is a number; '' is a known empty string (in Oracle, '' is treated as NULL). NULL is not equal to anything, including another NULL."
        }
      ]
    },
    {
      "id": "q11",
      "label": "Q11",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "DISTINCT vs GROUP BY?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Both remove duplicates and often produce the same plan. GROUP BY is needed when you also aggregate. DISTINCT applies to the whole select list, not just the first column."
        }
      ]
    },
    {
      "id": "q12",
      "label": "Q12",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "UNION vs UNION ALL?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "UNION removes duplicates (extra sort/hash cost). UNION ALL keeps everything and is faster. Both need the same column count and compatible types; column names come from the first query."
        }
      ]
    },
    {
      "id": "q13",
      "label": "Q13",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "How does ORDER BY work, and what about NULLs?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Without ORDER BY the row order is not guaranteed. Default is ASC. Postgres treats NULL as the largest value (last in ASC); MySQL and SQL Server treat it as the smallest (first in ASC). Postgres and Oracle support NULLS FIRST / NULLS LAST."
        }
      ]
    },
    {
      "id": "q14",
      "label": "Q14",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "How do you limit rows and paginate?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "MySQL/Postgres: LIMIT n OFFSET m. SQL Server: TOP n or OFFSET m ROWS FETCH NEXT n ROWS ONLY. Oracle: FETCH FIRST n ROWS ONLY. OFFSET scans and discards rows, so deep pages are slow; use keyset pagination (see Q149)."
        }
      ]
    },
    {
      "id": "q15",
      "label": "Q15",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "How does LIKE work?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "% matches any number of characters, _ matches exactly one. LIKE 'abc%' can use an index; LIKE '%abc' cannot. Case sensitivity depends on collation (Postgres: use ILIKE)."
        }
      ]
    },
    {
      "id": "q16",
      "label": "Q16",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "Is BETWEEN inclusive?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Yes, both ends. For timestamps use >= start AND < next_day instead of BETWEEN '2024-01-01' AND '2024-01-31', which misses most of Jan 31."
        }
      ]
    },
    {
      "id": "q17",
      "label": "Q17",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "Why use aliases?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Readable output names, shorter table references, and they are mandatory for self-joins and derived tables."
        }
      ]
    },
    {
      "id": "q18",
      "label": "Q18",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "COUNT(*) vs COUNT(col) vs COUNT(DISTINCT col)?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "COUNT(*) counts rows. COUNT(col) counts non-NULL values. COUNT(DISTINCT col) counts unique non-NULL values."
        }
      ]
    },
    {
      "id": "q19",
      "label": "Q19",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "What constraints exist?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "NOT NULL, UNIQUE, PRIMARY KEY, FOREIGN KEY, CHECK, DEFAULT."
        }
      ]
    },
    {
      "id": "q20",
      "label": "Q20",
      "kind": "concepts",
      "group": "Fundamentals",
      "title": "Aggregate vs scalar functions?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Aggregate functions collapse many rows into one value (SUM, AVG, COUNT, MIN, MAX). Scalar functions return one value per input row (UPPER, ROUND, COALESCE)."
        }
      ]
    },
    {
      "id": "q21",
      "label": "Q21",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "How do you test for NULL?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "IS NULL / IS NOT NULL. = NULL evaluates to UNKNOWN and the row is dropped. SQL uses three-valued logic (TRUE, FALSE, UNKNOWN); WHERE keeps only TRUE."
        }
      ]
    },
    {
      "id": "q22",
      "label": "Q22",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "Why does NOT IN return nothing when the subquery has a NULL?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "x NOT IN (1, 2, NULL) becomes x<>1 AND x<>2 AND x<>NULL; the last term is UNKNOWN, so the whole expression is never TRUE. Use NOT EXISTS, or filter NULLs inside the subquery."
        }
      ]
    },
    {
      "id": "q23",
      "label": "Q23",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "COALESCE vs ISNULL vs IFNULL vs NVL?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "COALESCE(a, b, c) returns the first non-NULL and is ANSI standard. ISNULL (SQL Server), IFNULL (MySQL) and NVL (Oracle) take two arguments. Prefer COALESCE for portability."
        }
      ]
    },
    {
      "id": "q24",
      "label": "Q24",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "What is NULLIF good for?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "NULLIF(a, b) returns NULL when a = b. Classic use is avoiding divide-by-zero: revenue / NULLIF(visits, 0)."
        }
      ]
    },
    {
      "id": "q25",
      "label": "Q25",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "How does CASE work?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "It evaluates conditions top to bottom and returns the first match; no match and no ELSE gives NULL. Works in SELECT, WHERE, ORDER BY, UPDATE and inside aggregates (conditional aggregation, Q62)."
        }
      ]
    },
    {
      "id": "q26",
      "label": "Q26",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "What is the precedence of AND and OR?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "AND binds tighter than OR. a OR b AND c means a OR (b AND c). Always add parentheses."
        }
      ]
    },
    {
      "id": "q27",
      "label": "Q27",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "How do you work with dates across databases?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "-- Postgres: EXTRACT(YEAR FROM d), d + INTERVAL '7 days', DATE_TRUNC('month', d), d2 - d1\n-- MySQL:    YEAR(d), DATE_ADD(d, INTERVAL 7 DAY), DATEDIFF(d2, d1)\n-- SQL Srv:  DATEPART(year, d), DATEADD(day, 7, d), DATEDIFF(day, d1, d2)"
        }
      ]
    },
    {
      "id": "q28",
      "label": "Q28",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "How do you get rows from the last 30 days?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "WHERE order_date >= CURRENT_DATE - INTERVAL '30 days' (Postgres); CURDATE() - INTERVAL 30 DAY (MySQL); DATEADD(day, -30, GETDATE()) (SQL Server). Keep the column bare so an index can be used."
        }
      ]
    },
    {
      "id": "q29",
      "label": "Q29",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "Which string functions should you know?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "CONCAT or ||, SUBSTRING, LEFT/RIGHT, TRIM, REPLACE, UPPER/LOWER, LENGTH/LEN, POSITION/CHARINDEX. Example, domain from email: SUBSTRING(email FROM POSITION('@' IN email) + 1)."
        }
      ]
    },
    {
      "id": "q30",
      "label": "Q30",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "CAST vs implicit conversion?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "CAST/CONVERT is explicit. Implicit conversion can silently change results and, when applied to an indexed column (comparing a VARCHAR column to a number), can disable the index."
        }
      ]
    },
    {
      "id": "q31",
      "label": "Q31",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "ANY vs ALL?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "salary > ALL (subquery) means greater than every value; > ANY means greater than at least one. ALL over an empty set is TRUE."
        }
      ]
    },
    {
      "id": "q32",
      "label": "Q32",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "What does IN really do?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "It is shorthand for a chain of ORs. A NULL in the list never matches. Very large IN lists perform poorly; join to a temp table instead."
        }
      ]
    },
    {
      "id": "q33",
      "label": "Q33",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "What are the NULL logic rules?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "NULL AND FALSE = FALSE, NULL OR TRUE = TRUE, NULL = NULL = UNKNOWN. Aggregates ignore NULLs (except COUNT(*)). GROUP BY and DISTINCT treat all NULLs as one group."
        }
      ]
    },
    {
      "id": "q34",
      "label": "Q34",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "What is the integer division trap?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "5 / 2 returns 2 in Postgres and SQL Server (both integers), 2.5 in MySQL. Force decimals: 5 * 1.0 / 2. Related: ROUND, CEIL, FLOOR."
        }
      ]
    },
    {
      "id": "q35",
      "label": "Q35",
      "kind": "concepts",
      "group": "Filtering, NULLs, CASE and Functions",
      "title": "How do you do case-insensitive comparison?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Depends on collation: MySQL and SQL Server default to case-insensitive; Postgres is case-sensitive, so use ILIKE or LOWER(a) = LOWER(b) (with a functional index)."
        }
      ]
    },
    {
      "id": "q36",
      "label": "Q36",
      "kind": "concepts",
      "group": "Joins",
      "title": "What types of joins exist?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "INNER (matching rows only), LEFT (all left + matches), RIGHT, FULL OUTER (all rows from both), CROSS (Cartesian product), SELF (table joined to itself)."
        }
      ]
    },
    {
      "id": "q37",
      "label": "Q37",
      "kind": "concepts",
      "group": "Joins",
      "title": "INNER vs LEFT JOIN?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "INNER drops unmatched rows. LEFT keeps every left row and fills right columns with NULL when there is no match."
        }
      ]
    },
    {
      "id": "q38",
      "label": "Q38",
      "kind": "concepts",
      "group": "Joins",
      "title": "ON vs WHERE in a LEFT JOIN?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "A filter on the right table in WHERE removes the NULL-extended rows, turning the LEFT JOIN into an INNER JOIN. Put right-table filters in ON."
        },
        {
          "type": "code",
          "text": "SELECT c.customer_id, COUNT(o.order_id) AS done_orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'done'\nGROUP BY c.customer_id;"
        }
      ]
    },
    {
      "id": "q39",
      "label": "Q39",
      "kind": "concepts",
      "group": "Joins",
      "title": "When do you use a self join?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "When rows relate to other rows in the same table: employee→manager, finding duplicates, comparing a row to the next one, pairs of rows."
        },
        {
          "type": "code",
          "text": "SELECT e.name, m.name AS manager\nFROM employees e LEFT JOIN employees m ON e.manager_id = m.emp_id;"
        }
      ]
    },
    {
      "id": "q40",
      "label": "Q40",
      "kind": "concepts",
      "group": "Joins",
      "title": "What is a CROSS JOIN used for?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "All combinations of two sets: generating a calendar × product grid, test data, or filling missing combinations before a LEFT JOIN."
        }
      ]
    },
    {
      "id": "q41",
      "label": "Q41",
      "kind": "concepts",
      "group": "Joins",
      "title": "FULL OUTER JOIN, and how do you emulate it in MySQL?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Returns unmatched rows from both sides. MySQL has none: LEFT JOIN ... UNION ... RIGHT JOIN ...."
        }
      ]
    },
    {
      "id": "q42",
      "label": "Q42",
      "kind": "concepts",
      "group": "Joins",
      "title": "Why avoid NATURAL JOIN?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "It joins on all same-named columns implicitly. A new column with a matching name silently changes the result."
        }
      ]
    },
    {
      "id": "q43",
      "label": "Q43",
      "kind": "concepts",
      "group": "Joins",
      "title": "Equi join vs non-equi join?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Equi join uses =. Non-equi uses <, >, BETWEEN (salary bands, date ranges, overlapping intervals)."
        }
      ]
    },
    {
      "id": "q44",
      "label": "Q44",
      "kind": "concepts",
      "group": "Joins",
      "title": "Why did my SUM double after a join?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Fan-out: joining to a one-to-many table repeats the parent row for each child. Aggregate the child table first in a subquery or CTE, then join."
        }
      ]
    },
    {
      "id": "q45",
      "label": "Q45",
      "kind": "concepts",
      "group": "Joins",
      "title": "How do you find rows in A with no match in B (anti-join)?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT c.* FROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.order_id IS NULL;\n\nSELECT c.* FROM customers c\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);"
        },
        {
          "type": "text",
          "text": "Third option is NOT IN, but it is unsafe if the subquery can return NULL (Q22)."
        }
      ]
    },
    {
      "id": "q46",
      "label": "Q46",
      "kind": "concepts",
      "group": "Joins",
      "title": "What is a semi-join?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Return rows from A that have at least one match in B, without duplicating A's rows. Written with EXISTS or IN."
        }
      ]
    },
    {
      "id": "q47",
      "label": "Q47",
      "kind": "concepts",
      "group": "Joins",
      "title": "A has ids (1,1,2,NULL), B has (1,2,2,NULL). Row counts for each join on id?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "INNER = 4 (1↔1 gives 2, 2↔2 gives 2; NULLs never match). LEFT = 5. RIGHT = 5. FULL = 6."
        }
      ]
    },
    {
      "id": "q48",
      "label": "Q48",
      "kind": "concepts",
      "group": "Joins",
      "title": "Which join algorithms exist?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Nested loop (good for small or indexed lookups), hash join (large unsorted inputs, equality only), merge join (both inputs sorted on the key)."
        }
      ]
    },
    {
      "id": "q49",
      "label": "Q49",
      "kind": "concepts",
      "group": "Joins",
      "title": "ON vs USING?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "USING (customer_id) is shorthand when both tables have the same column name, and returns that column once. Not available in SQL Server."
        }
      ]
    },
    {
      "id": "q50",
      "label": "Q50",
      "kind": "concepts",
      "group": "Joins",
      "title": "JOIN vs subquery: which is faster?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Modern optimizers often rewrite one into the other. Judge by the execution plan, not by style. Use EXISTS for existence checks, joins when you need columns from both sides."
        }
      ]
    },
    {
      "id": "q51",
      "label": "Q51",
      "kind": "concepts",
      "group": "Joins",
      "title": "Does join order in the query matter?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "For INNER joins the optimizer reorders freely. For outer joins order changes semantics, so it matters logically."
        }
      ]
    },
    {
      "id": "q52",
      "label": "Q52",
      "kind": "concepts",
      "group": "Joins",
      "title": "How do you UPDATE using another table?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "-- Postgres\nUPDATE orders o SET status = 'vip' FROM customers c\nWHERE c.customer_id = o.customer_id AND c.city = 'Pune';\n-- MySQL\nUPDATE orders o JOIN customers c ON c.customer_id = o.customer_id\nSET o.status = 'vip' WHERE c.city = 'Pune';\n-- SQL Server\nUPDATE o SET status = 'vip' FROM orders o\nJOIN customers c ON c.customer_id = o.customer_id WHERE c.city = 'Pune';"
        }
      ]
    },
    {
      "id": "q53",
      "label": "Q53",
      "kind": "concepts",
      "group": "Joins",
      "title": "What are LATERAL / CROSS APPLY joins?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "A join where the right side can reference columns of the left row. Typical use: top N rows per parent."
        },
        {
          "type": "code",
          "text": "SELECT c.customer_id, x.order_id\nFROM customers c\nCROSS JOIN LATERAL (\n  SELECT order_id FROM orders o\n  WHERE o.customer_id = c.customer_id\n  ORDER BY order_date DESC LIMIT 3\n) x;"
        },
        {
          "type": "text",
          "text": "SQL Server: CROSS APPLY with TOP 3."
        }
      ]
    },
    {
      "id": "q54",
      "label": "Q54",
      "kind": "concepts",
      "group": "Joins",
      "title": "How do you join on a range?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "JOIN grades g ON e.salary BETWEEN g.low AND g.high. Make sure ranges do not overlap or rows will duplicate."
        }
      ]
    },
    {
      "id": "q55",
      "label": "Q55",
      "kind": "concepts",
      "group": "Joins",
      "title": "How do you join with NULL-safe equality?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Postgres: a.x IS NOT DISTINCT FROM b.x. MySQL: a.x <=> b.x. Portable: (a.x = b.x OR (a.x IS NULL AND b.x IS NULL))."
        }
      ]
    },
    {
      "id": "q56",
      "label": "Q56",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "Why does selecting a non-grouped column fail?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Every selected column must be in GROUP BY or inside an aggregate; otherwise the value is ambiguous. MySQL without ONLY_FULL_GROUP_BY silently picks an arbitrary row, which is a bug source."
        }
      ]
    },
    {
      "id": "q57",
      "label": "Q57",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "Give a HAVING example.",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT dept_id, COUNT(*) AS headcount\nFROM employees GROUP BY dept_id HAVING COUNT(*) > 5;"
        }
      ]
    },
    {
      "id": "q58",
      "label": "Q58",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "How do aggregates treat NULL?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "SUM, AVG, MIN, MAX and COUNT(col) ignore NULLs. AVG divides by the non-NULL count, not the row count. Use AVG(COALESCE(x, 0)) if NULL should count as zero."
        }
      ]
    },
    {
      "id": "q59",
      "label": "Q59",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "Why do zero-count groups disappear?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "GROUP BY only sees rows that exist. Start from the parent table and LEFT JOIN, then COUNT(child.id) (not COUNT(*))."
        }
      ]
    },
    {
      "id": "q60",
      "label": "Q60",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "Can you GROUP BY multiple columns?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Yes; each unique combination is one group. Positional GROUP BY 1, 2 works but hurts readability."
        }
      ]
    },
    {
      "id": "q61",
      "label": "Q61",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "ROLLUP, CUBE, GROUPING SETS?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "GROUP BY ROLLUP (region, product) gives per-region subtotals plus a grand total. CUBE gives every combination. GROUPING SETS lets you list the exact sets. MySQL syntax: GROUP BY region, product WITH ROLLUP."
        }
      ]
    },
    {
      "id": "q62",
      "label": "Q62",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "What is conditional aggregation (pivot)?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT customer_id,\n  SUM(CASE WHEN status = 'done' THEN amount ELSE 0 END) AS done_amt,\n  COUNT(CASE WHEN status = 'cancelled' THEN 1 END) AS cancelled_cnt\nFROM orders GROUP BY customer_id;"
        }
      ]
    },
    {
      "id": "q63",
      "label": "Q63",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "How do you concatenate values per group?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "MySQL: GROUP_CONCAT. Postgres/SQL Server: STRING_AGG(name, ', ' ORDER BY name). Oracle: LISTAGG."
        }
      ]
    },
    {
      "id": "q64",
      "label": "Q64",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "What is the average-of-averages trap?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Averaging group averages ignores group sizes. Use SUM(total) / SUM(count) for a correct weighted average."
        }
      ]
    },
    {
      "id": "q65",
      "label": "Q65",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "How do you compute a median?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary) (Postgres, Oracle, SQL Server as a window function). MySQL: ROW_NUMBER approach (see P25)."
        }
      ]
    },
    {
      "id": "q66",
      "label": "Q66",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "How do you compute a running total?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "SUM(amount) OVER (ORDER BY order_date). See Q90 for frame details."
        }
      ]
    },
    {
      "id": "q67",
      "label": "Q67",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "How do you compute percent of total?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "amount * 100.0 / SUM(amount) OVER (), or per group with OVER (PARTITION BY category)."
        }
      ]
    },
    {
      "id": "q68",
      "label": "Q68",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "COUNT(CASE WHEN x THEN 1 ELSE 0 END) counts everything. Why?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "0 is not NULL, so every row is counted. Drop the ELSE, or use SUM(CASE ... THEN 1 ELSE 0 END)."
        }
      ]
    },
    {
      "id": "q69",
      "label": "Q69",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "Can HAVING be used without GROUP BY?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Yes; the whole table is treated as one group: SELECT COUNT(*) FROM t HAVING COUNT(*) > 10."
        }
      ]
    },
    {
      "id": "q70",
      "label": "Q70",
      "kind": "concepts",
      "group": "Aggregation and GROUP BY",
      "title": "How do you count distinct combinations of two columns?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "MySQL: COUNT(DISTINCT a, b). Portable: SELECT COUNT(*) FROM (SELECT DISTINCT a, b FROM t) x."
        }
      ]
    },
    {
      "id": "q71",
      "label": "Q71",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "What types of subqueries exist?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Scalar (one value), row, table/derived (in FROM), and correlated (references the outer query). They can appear in SELECT, FROM, WHERE and HAVING."
        }
      ]
    },
    {
      "id": "q72",
      "label": "Q72",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "Correlated vs non-correlated subquery?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "A non-correlated subquery runs once. A correlated one references the outer row and logically runs per row (optimizers often unnest it)."
        },
        {
          "type": "code",
          "text": "SELECT e.name FROM employees e\nWHERE e.salary > (SELECT AVG(salary) FROM employees WHERE dept_id = e.dept_id);"
        }
      ]
    },
    {
      "id": "q73",
      "label": "Q73",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "IN vs EXISTS?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "EXISTS stops at the first match and is NULL-safe; good when the inner set is large. IN compares against a list; fine for small sets. Optimizers often produce the same plan. NOT IN and NOT EXISTS differ when NULLs are present (Q22)."
        }
      ]
    },
    {
      "id": "q74",
      "label": "Q74",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "CTE vs subquery vs temp table vs view?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "list",
          "text": "CTE: named query valid for one statement; readable, reusable within the statement, supports recursion."
        },
        {
          "type": "list",
          "text": "Derived table: inline subquery in FROM."
        },
        {
          "type": "list",
          "text": "Temp table: physically materialized, can be indexed, lives for the session."
        },
        {
          "type": "list",
          "text": "View: saved query that persists in the database."
        }
      ]
    },
    {
      "id": "q75",
      "label": "Q75",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "What is a recursive CTE?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "An anchor query plus a recursive member joined to the CTE itself; it stops when the recursive part returns no rows. Add a depth limit or cycle check for safety."
        },
        {
          "type": "code",
          "text": "WITH RECURSIVE org AS (\n  SELECT emp_id, name, manager_id, 1 AS lvl FROM employees WHERE manager_id IS NULL\n  UNION ALL\n  SELECT e.emp_id, e.name, e.manager_id, o.lvl + 1\n  FROM employees e JOIN org o ON e.manager_id = o.emp_id\n)\nSELECT * FROM org;"
        },
        {
          "type": "text",
          "text": "SQL Server omits the RECURSIVE keyword."
        }
      ]
    },
    {
      "id": "q76",
      "label": "Q76",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "Is a CTE materialized?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Depends on the engine. Postgres 12+ inlines a non-recursive CTE referenced once (use MATERIALIZED to force). SQL Server re-evaluates it at each reference. MySQL 8 may merge or materialize."
        }
      ]
    },
    {
      "id": "q77",
      "label": "Q77",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "Why does a derived table need an alias?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "MySQL and Postgres require every derived table in FROM to have an alias so columns can be referenced."
        }
      ]
    },
    {
      "id": "q78",
      "label": "Q78",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "What happens when a scalar subquery returns more than one row?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Error. Fix it with an aggregate, LIMIT 1 with ORDER BY, or turn it into a join."
        }
      ]
    },
    {
      "id": "q79",
      "label": "Q79",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "Fastest way to get the second highest salary?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT MAX(salary) FROM employees\nWHERE salary < (SELECT MAX(salary) FROM employees);"
        },
        {
          "type": "text",
          "text": "Returns NULL if there is no second value. DENSE_RANK and OFFSET versions are in P1."
        }
      ]
    },
    {
      "id": "q80",
      "label": "Q80",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "Can a derived table be reused in the same query?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "No; you must repeat it. A CTE can be referenced multiple times."
        }
      ]
    },
    {
      "id": "q81",
      "label": "Q81",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "NOT EXISTS vs NOT IN vs LEFT JOIN ... IS NULL?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "NOT EXISTS and LEFT JOIN ... IS NULL are NULL-safe and usually get the same plan. NOT IN returns no rows if the subquery contains a NULL."
        }
      ]
    },
    {
      "id": "q82",
      "label": "Q82",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "How do you delete or update using a subquery on the same table in MySQL?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "MySQL rejects selecting from the table being modified. Wrap the subquery in a derived table:"
        },
        {
          "type": "code",
          "text": "DELETE FROM employees\nWHERE emp_id IN (SELECT emp_id FROM (SELECT emp_id FROM employees WHERE salary < 1000) t);"
        }
      ]
    },
    {
      "id": "q83",
      "label": "Q83",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "Can you chain several CTEs?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Yes: WITH a AS (...), b AS (...) SELECT .... Later CTEs can reference earlier ones."
        }
      ]
    },
    {
      "id": "q84",
      "label": "Q84",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "Subquery or join: how do you choose?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Use a join when you need columns from both tables. Use EXISTS/IN for pure filtering. Aggregate child tables before joining to avoid fan-out (Q44)."
        }
      ]
    },
    {
      "id": "q85",
      "label": "Q85",
      "kind": "concepts",
      "group": "Subqueries and CTEs",
      "title": "What is the problem with a correlated subquery in the SELECT list?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "It may execute once per output row. Replace it with a join to a pre-aggregated table or a window function."
        }
      ]
    },
    {
      "id": "q86",
      "label": "Q86",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "What are window functions and how do they differ from GROUP BY?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "They compute a value over a set of rows related to the current row without collapsing rows. GROUP BY returns one row per group; a window function keeps every row. Syntax: func() OVER (PARTITION BY ... ORDER BY ... frame)."
        }
      ]
    },
    {
      "id": "q87",
      "label": "Q87",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "ROW_NUMBER vs RANK vs DENSE_RANK?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "For salaries 100, 100, 90: ROW_NUMBER = 1, 2, 3; RANK = 1, 1, 3 (gap after ties); DENSE_RANK = 1, 1, 2 (no gap)."
        }
      ]
    },
    {
      "id": "q88",
      "label": "Q88",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "PARTITION BY vs ORDER BY inside OVER?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "PARTITION BY restarts the calculation for each group. ORDER BY defines the sequence inside the partition and, for aggregates, makes them cumulative."
        }
      ]
    },
    {
      "id": "q89",
      "label": "Q89",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "What do LAG and LEAD do?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Read a value from the previous or next row: LAG(amount, 1, 0) OVER (PARTITION BY customer_id ORDER BY order_date). Arguments: column, offset, default."
        }
      ]
    },
    {
      "id": "q90",
      "label": "Q90",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "How do you write a running total with an explicit frame?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SUM(amount) OVER (PARTITION BY customer_id ORDER BY order_date\n                  ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)"
        }
      ]
    },
    {
      "id": "q91",
      "label": "Q91",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "ROWS vs RANGE?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "ROWS counts physical rows. RANGE includes every peer row with the same ORDER BY value, so ties are summed together."
        }
      ]
    },
    {
      "id": "q92",
      "label": "Q92",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "What is the default-frame gotcha with LAST_VALUE?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "With ORDER BY, the default frame ends at the current row (and its peers), so LAST_VALUE returns the current row. Specify ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING."
        }
      ]
    },
    {
      "id": "q93",
      "label": "Q93",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "FIRST_VALUE, LAST_VALUE, NTH_VALUE?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Return the first, last or nth value in the window frame; useful for 'first order amount per customer' or 'latest status'."
        }
      ]
    },
    {
      "id": "q94",
      "label": "Q94",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "What does NTILE(n) do?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Splits ordered rows into n roughly equal buckets (NTILE(4) gives quartiles; bucket sizes differ by at most one)."
        }
      ]
    },
    {
      "id": "q95",
      "label": "Q95",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "How do you compute a moving average?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "AVG(amount) OVER (ORDER BY d ROWS BETWEEN 6 PRECEDING AND CURRENT ROW). This is row-based; if dates have gaps use a RANGE interval frame (Postgres) or fill the gaps first."
        }
      ]
    },
    {
      "id": "q96",
      "label": "Q96",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "Top N rows per group?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT * FROM (\n  SELECT e.*, DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk\n  FROM employees e\n) t WHERE rnk <= 3;"
        },
        {
          "type": "text",
          "text": "Use ROW_NUMBER for exactly N rows, DENSE_RANK to include ties."
        }
      ]
    },
    {
      "id": "q97",
      "label": "Q97",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "Why can't you use a window function in WHERE?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Window functions are evaluated after WHERE, GROUP BY and HAVING. Wrap the query in a subquery or CTE and filter outside. Snowflake, BigQuery and Teradata have QUALIFY for this."
        }
      ]
    },
    {
      "id": "q98",
      "label": "Q98",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "PERCENT_RANK vs CUME_DIST?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "PERCENT_RANK = (rank − 1) / (n − 1). CUME_DIST = rows with value ≤ current / n."
        }
      ]
    },
    {
      "id": "q99",
      "label": "Q99",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "How do you delete duplicates with ROW_NUMBER?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "DELETE FROM t WHERE id IN (\n  SELECT id FROM (\n    SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS rn FROM t\n  ) x WHERE rn > 1\n);"
        }
      ]
    },
    {
      "id": "q100",
      "label": "Q100",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "How do you get each row's share of its group total?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "amount * 100.0 / SUM(amount) OVER (PARTITION BY category)."
        }
      ]
    },
    {
      "id": "q101",
      "label": "Q101",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "What is a named window?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "SELECT ..., SUM(x) OVER w FROM t WINDOW w AS (PARTITION BY dept_id ORDER BY d). Avoids repeating the definition. Not supported in SQL Server."
        }
      ]
    },
    {
      "id": "q102",
      "label": "Q102",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "What are gaps and islands?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Finding consecutive runs. Trick: for a sorted sequence, value - ROW_NUMBER() is constant within a consecutive run. Group by that constant. See P19 and P38."
        }
      ]
    },
    {
      "id": "q103",
      "label": "Q103",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "How do you compute month-over-month growth?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "(rev - LAG(rev) OVER (ORDER BY m)) * 100.0 / NULLIF(LAG(rev) OVER (ORDER BY m), 0). The first month is NULL by design."
        }
      ]
    },
    {
      "id": "q104",
      "label": "Q104",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "What do window functions cost?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Each distinct PARTITION/ORDER combination needs a sort. An index on (partition columns, order columns) can remove the sort. Reuse the same window spec across functions."
        }
      ]
    },
    {
      "id": "q105",
      "label": "Q105",
      "kind": "concepts",
      "group": "Window Functions",
      "title": "Can you window over aggregated results?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Yes; windows run after GROUP BY: SELECT month, SUM(amount) AS rev, SUM(SUM(amount)) OVER (ORDER BY month) AS running_rev FROM orders GROUP BY month."
        }
      ]
    },
    {
      "id": "q106",
      "label": "Q106",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "Write a CREATE TABLE with constraints.",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "CREATE TABLE orders (\n  order_id    BIGINT PRIMARY KEY,\n  customer_id BIGINT NOT NULL REFERENCES customers(customer_id) ON DELETE RESTRICT,\n  amount      NUMERIC(12,2) CHECK (amount >= 0),\n  status      VARCHAR(20) DEFAULT 'new',\n  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);"
        }
      ]
    },
    {
      "id": "q107",
      "label": "Q107",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "What can ALTER TABLE do, and what is the risk?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "ADD/DROP/ALTER COLUMN, ADD/DROP CONSTRAINT, RENAME. On large tables some changes take a heavy lock or rewrite the table; adding a column with a constant default is metadata-only in Postgres 11+."
        }
      ]
    },
    {
      "id": "q108",
      "label": "Q108",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "NOT NULL vs DEFAULT vs CHECK?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "NOT NULL forbids missing values. DEFAULT fills a value when omitted. CHECK enforces a rule (amount >= 0). Database constraints are the last line of defence against bad application code."
        }
      ]
    },
    {
      "id": "q109",
      "label": "Q109",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "Auto-generated IDs: options and trade-offs?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "AUTO_INCREMENT (MySQL), IDENTITY (SQL Server; Postgres GENERATED AS IDENTITY), SEQUENCE, SERIAL. UUIDs are globally unique and safe to merge across systems but larger, and random UUIDs fragment indexes (prefer time-ordered UUIDv7/ULID)."
        }
      ]
    },
    {
      "id": "q110",
      "label": "Q110",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "What are temporary tables for?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Staging intermediate results for the session, with indexes if needed: CREATE TEMP TABLE (Postgres/MySQL), #t (SQL Server). Dropped automatically."
        }
      ]
    },
    {
      "id": "q111",
      "label": "Q111",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "How do you copy a table?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "CREATE TABLE b AS SELECT * FROM a; (SQL Server: SELECT * INTO b FROM a). It copies data but not indexes or constraints. Postgres: CREATE TABLE b (LIKE a INCLUDING ALL) for structure."
        }
      ]
    },
    {
      "id": "q112",
      "label": "Q112",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "What is an upsert?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "-- Postgres\nINSERT INTO products (product_id, name, price) VALUES (1, 'Pen', 10)\nON CONFLICT (product_id) DO UPDATE SET price = EXCLUDED.price;\n\n-- MySQL\nINSERT INTO products (product_id, name, price) VALUES (1, 'Pen', 10)\nON DUPLICATE KEY UPDATE price = VALUES(price);"
        }
      ]
    },
    {
      "id": "q113",
      "label": "Q113",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "What does MERGE do?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Standard statement that compares a source to a target and runs WHEN MATCHED (UPDATE/DELETE) or WHEN NOT MATCHED (INSERT). Available in SQL Server, Oracle and Postgres 15+. See P48."
        }
      ]
    },
    {
      "id": "q114",
      "label": "Q114",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "How do you update different rows differently in one statement?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "UPDATE employees SET salary = CASE\n  WHEN dept_id = 1 THEN salary * 1.10\n  WHEN dept_id = 2 THEN salary * 1.05\n  ELSE salary END;"
        },
        {
          "type": "text",
          "text": "Run the same WHERE as a SELECT first and wrap the update in a transaction."
        }
      ]
    },
    {
      "id": "q115",
      "label": "Q115",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "ON DELETE CASCADE vs RESTRICT vs SET NULL?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "CASCADE deletes children automatically (dangerous on deep trees). RESTRICT blocks the delete. SET NULL keeps children and clears the link (column must be nullable)."
        }
      ]
    },
    {
      "id": "q116",
      "label": "Q116",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "Soft delete vs hard delete?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Soft delete flags rows (deleted_at): recoverable and auditable, but every query must filter, and unique constraints need partial indexes. Hard delete physically removes the row."
        }
      ]
    },
    {
      "id": "q117",
      "label": "Q117",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "Which data types for money and dates?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "DECIMAL(p, s) for money, or integer cents. Never FLOAT/DOUBLE (binary rounding: 0.1 + 0.2 ≠ 0.3). DATE for dates, TIMESTAMP for moments in time, BOOLEAN for flags."
        }
      ]
    },
    {
      "id": "q118",
      "label": "Q118",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "TIMESTAMP vs DATETIME, and time zones?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Store UTC and convert at display time. Postgres: prefer TIMESTAMPTZ. MySQL TIMESTAMP is stored as UTC with a 2038 range limit; DATETIME does no zone conversion."
        }
      ]
    },
    {
      "id": "q119",
      "label": "Q119",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "Composite primary key vs surrogate key?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Composite natural keys suit junction tables (order_id, product_id). A surrogate key simplifies foreign keys and ORMs; still add a UNIQUE constraint on the natural key."
        }
      ]
    },
    {
      "id": "q120",
      "label": "Q120",
      "kind": "concepts",
      "group": "DDL, DML and Constraints",
      "title": "How do you add a UNIQUE constraint when duplicates exist?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Find them (GROUP BY ... HAVING COUNT(*) > 1), merge or delete, then add the constraint. Postgres: CREATE UNIQUE INDEX CONCURRENTLY avoids blocking writes."
        }
      ]
    },
    {
      "id": "q121",
      "label": "Q121",
      "kind": "concepts",
      "group": "Normalization and Schema Design",
      "title": "Explain 1NF, 2NF, 3NF and BCNF.",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "list",
          "text": "1NF: atomic values, no repeating groups."
        },
        {
          "type": "list",
          "text": "2NF: 1NF + no partial dependency (non-key columns depend on the whole composite key)."
        },
        {
          "type": "list",
          "text": "3NF: 2NF + no transitive dependency (non-key columns depend on nothing but the key)."
        },
        {
          "type": "list",
          "text": "BCNF: every determinant is a candidate key."
        },
        {
          "type": "text",
          "text": "Mnemonic: 'the key, the whole key, and nothing but the key'."
        }
      ]
    },
    {
      "id": "q122",
      "label": "Q122",
      "kind": "concepts",
      "group": "Normalization and Schema Design",
      "title": "When do you denormalize?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "For read-heavy or analytical workloads where joins are too costly. The trade-off: faster reads against redundancy, update anomalies and extra maintenance (triggers or jobs)."
        }
      ]
    },
    {
      "id": "q123",
      "label": "Q123",
      "kind": "concepts",
      "group": "Normalization and Schema Design",
      "title": "How do you model 1:1, 1:N and M:N relationships?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "1:1: FK with a UNIQUE constraint. 1:N: FK on the 'many' side. M:N: a junction table with two FKs (composite primary key), e.g. order_items."
        }
      ]
    },
    {
      "id": "q124",
      "label": "Q124",
      "kind": "concepts",
      "group": "Normalization and Schema Design",
      "title": "How do ER concepts map to tables?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Entities become tables, attributes become columns, relationships become foreign keys or junction tables. Define cardinality (1:N) and optionality (nullable FK or not)."
        }
      ]
    },
    {
      "id": "q125",
      "label": "Q125",
      "kind": "concepts",
      "group": "Normalization and Schema Design",
      "title": "OLTP vs OLAP?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "OLTP: many small read/write transactions, normalized, row-oriented, current data (orders, payments). OLAP: large scans and aggregations, denormalized star schemas, often columnar, historical data (warehouses)."
        }
      ]
    },
    {
      "id": "q126",
      "label": "Q126",
      "kind": "concepts",
      "group": "Normalization and Schema Design",
      "title": "Star schema vs snowflake schema?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "A fact table (measures + foreign keys) surrounded by dimension tables. Star: denormalized dimensions, fewer joins, faster. Snowflake: normalized dimensions, less redundancy, more joins. Always state the grain (what one fact row represents)."
        }
      ]
    },
    {
      "id": "q127",
      "label": "Q127",
      "kind": "concepts",
      "group": "Normalization and Schema Design",
      "title": "Slowly Changing Dimensions: types 1, 2, 3?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Type 1: overwrite, no history. Type 2: add a new row with valid_from, valid_to and is_current, full history (most common). Type 3: keep the previous value in an extra column, limited history."
        }
      ]
    },
    {
      "id": "q128",
      "label": "Q128",
      "kind": "concepts",
      "group": "Normalization and Schema Design",
      "title": "Design a schema for e-commerce orders.",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "customers, addresses, products, orders (customer_id, status, placed_at, total), order_items (order_id, product_id, qty, unit_price), payments. Snapshot the unit price into order_items so later price changes do not rewrite history. Index every FK; use DECIMAL for money."
        }
      ]
    },
    {
      "id": "q129",
      "label": "Q129",
      "kind": "concepts",
      "group": "Normalization and Schema Design",
      "title": "How do you store hierarchical data?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Adjacency list (parent_id; simple, use a recursive CTE), materialized path ('/1/4/9/'), nested sets (fast reads, slow writes), closure table (all ancestor/descendant pairs, flexible queries)."
        }
      ]
    },
    {
      "id": "q130",
      "label": "Q130",
      "kind": "concepts",
      "group": "Normalization and Schema Design",
      "title": "What is wrong with EAV (entity-attribute-value)?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "It is flexible but loses data types, constraints and easy querying. Prefer proper columns or a JSON column."
        }
      ]
    },
    {
      "id": "q131",
      "label": "Q131",
      "kind": "concepts",
      "group": "Normalization and Schema Design",
      "title": "When should you store JSON in a relational table?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "For sparse or semi-structured attributes. Postgres JSONB with a GIN index works well. Avoid it for fields you frequently filter, join or aggregate on."
        }
      ]
    },
    {
      "id": "q132",
      "label": "Q132",
      "kind": "concepts",
      "group": "Normalization and Schema Design",
      "title": "Partitioning vs sharding?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Partitioning splits one table into pieces inside one database (range, list, hash) for pruning and maintenance. Sharding spreads data across servers by a shard key to scale writes, at the cost of cross-shard joins and transactions."
        }
      ]
    },
    {
      "id": "q133",
      "label": "Q133",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "What is an index and why does it help?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "A separate sorted structure (usually a B-tree) that finds rows without scanning the table: fast lookups, range scans and sort avoidance. The cost is extra storage and slower writes."
        }
      ]
    },
    {
      "id": "q134",
      "label": "Q134",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "Clustered vs non-clustered index?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Clustered: defines the physical row order, one per table (InnoDB primary key, SQL Server). Non-clustered: separate structure with pointers to rows, many per table. Postgres tables are heaps and have no continuously maintained clustered index."
        }
      ]
    },
    {
      "id": "q135",
      "label": "Q135",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "Composite index and the leftmost-prefix rule?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "An index on (a, b, c) serves filters on a; a, b; and a, b, c, but not b alone. Column order: equality columns first, then range column, then sort columns."
        }
      ]
    },
    {
      "id": "q136",
      "label": "Q136",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "What is a covering index?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "An index containing every column the query needs, so the table is never touched (index-only scan). Use INCLUDE columns (Postgres 11+, SQL Server) to add non-key columns."
        }
      ]
    },
    {
      "id": "q137",
      "label": "Q137",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "What makes a predicate non-sargable?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Things that stop index use: a function on the column (WHERE YEAR(d) = 2024), a leading wildcard, implicit type conversion, arithmetic on the column (amount + 10 > 100), OR across different columns. Rewrite: d >= '2024-01-01' AND d < '2025-01-01'."
        }
      ]
    },
    {
      "id": "q138",
      "label": "Q138",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "When can an index hurt?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Every INSERT/UPDATE/DELETE must maintain every index. Low-selectivity columns (boolean, status) rarely benefit, tiny tables do not need them, and too many indexes bloat storage."
        }
      ]
    },
    {
      "id": "q139",
      "label": "Q139",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "What are selectivity and cardinality?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Cardinality is the number of distinct values. Selectivity is distinct values divided by rows. High selectivity (email, id) makes an index useful; low (gender) does not."
        }
      ]
    },
    {
      "id": "q140",
      "label": "Q140",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "How do you read an execution plan?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Use EXPLAIN / EXPLAIN ANALYZE (Postgres, MySQL 8) or the plan viewer in SSMS. Check: scan type (sequential vs index), join type and order, estimated vs actual rows (a large gap means stale statistics), sorts spilling to disk, and filters applied late."
        }
      ]
    },
    {
      "id": "q141",
      "label": "Q141",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "Index seek vs table scan?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "A seek navigates the B-tree to specific rows; a scan reads everything. A scan is fine, even faster, when the query returns a large share of the table."
        }
      ]
    },
    {
      "id": "q142",
      "label": "Q142",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "How do you optimize a slow query?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "list",
          "text": "Read the plan (EXPLAIN)."
        },
        {
          "type": "list",
          "text": "Check sargability and index usage."
        },
        {
          "type": "list",
          "text": "Select only the needed columns and filter early."
        },
        {
          "type": "list",
          "text": "Fix fan-out joins and replace correlated subqueries."
        },
        {
          "type": "list",
          "text": "Refresh statistics."
        },
        {
          "type": "list",
          "text": "Add or adjust a composite or covering index."
        },
        {
          "type": "list",
          "text": "For huge data: pre-aggregate, partition, or materialize."
        }
      ]
    },
    {
      "id": "q143",
      "label": "Q143",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "Why avoid SELECT *?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Extra I/O and network, blocks covering indexes, breaks when columns change, and creates ambiguous column names in joins."
        }
      ]
    },
    {
      "id": "q144",
      "label": "Q144",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "Which index types exist?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "B-tree (default), hash (equality only), GIN/GiST (JSON, arrays, full-text, geo), bitmap (low cardinality, warehouses), full-text, columnstore (analytics)."
        }
      ]
    },
    {
      "id": "q145",
      "label": "Q145",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "Unique, partial and functional indexes?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Unique enforces uniqueness. Partial indexes only some rows: CREATE INDEX ... WHERE deleted_at IS NULL. Functional indexes an expression: CREATE INDEX ON users (LOWER(email))."
        }
      ]
    },
    {
      "id": "q146",
      "label": "Q146",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "Should foreign keys be indexed?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Yes. Joins and ON DELETE checks scan the child table. MySQL InnoDB creates the index automatically; Postgres and SQL Server do not."
        }
      ]
    },
    {
      "id": "q147",
      "label": "Q147",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "What are statistics and why do they matter?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Data-distribution summaries the optimizer uses for row estimates. Stale statistics cause bad plans. Refresh with ANALYZE (Postgres) or UPDATE STATISTICS (SQL Server)."
        }
      ]
    },
    {
      "id": "q148",
      "label": "Q148",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "What does table partitioning give you?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Partition pruning (scan only relevant partitions), easy archiving (drop a partition), and parallelism. Types: range, list, hash. Queries must filter on the partition key to benefit."
        }
      ]
    },
    {
      "id": "q149",
      "label": "Q149",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "What is keyset pagination?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT * FROM orders\nWHERE (order_date, order_id) < (:last_date, :last_id)\nORDER BY order_date DESC, order_id DESC\nLIMIT 20;"
        },
        {
          "type": "text",
          "text": "Uses an index, stays fast on deep pages and does not skip or repeat rows. Downside: cannot jump to an arbitrary page."
        }
      ]
    },
    {
      "id": "q150",
      "label": "Q150",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "What is parameter sniffing?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "The engine caches a plan built for the first parameter values; with skewed data it can be bad for others. Fixes: RECOMPILE, OPTIMIZE FOR, or restructuring the query."
        }
      ]
    },
    {
      "id": "q151",
      "label": "Q151",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "What is the N+1 query problem?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "The app runs 1 query for parents plus N queries for children. Fix with a join, a batched IN (...) query, or ORM eager loading."
        }
      ]
    },
    {
      "id": "q152",
      "label": "Q152",
      "kind": "concepts",
      "group": "Indexes and Performance",
      "title": "View vs materialized view?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "A view stores only the query and runs it each time. A materialized view stores the results; reads are fast but data is stale until refreshed (REFRESH MATERIALIZED VIEW)."
        }
      ]
    },
    {
      "id": "q153",
      "label": "Q153",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "What is ACID?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "list",
          "text": "Atomicity: all statements succeed or none do."
        },
        {
          "type": "list",
          "text": "Consistency: a transaction moves the database from one valid state to another; constraints hold."
        },
        {
          "type": "list",
          "text": "Isolation: concurrent transactions do not see each other's partial work."
        },
        {
          "type": "list",
          "text": "Durability: committed data survives crashes (write-ahead log)."
        }
      ]
    },
    {
      "id": "q154",
      "label": "Q154",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "Isolation levels and the anomalies they prevent?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "list",
          "text": "READ UNCOMMITTED: allows dirty reads (seeing uncommitted data)."
        },
        {
          "type": "list",
          "text": "READ COMMITTED: no dirty reads; allows non-repeatable reads (a row changes between two reads)."
        },
        {
          "type": "list",
          "text": "REPEATABLE READ: no non-repeatable reads; phantoms (new rows in a repeated range query) may occur."
        },
        {
          "type": "list",
          "text": "SERIALIZABLE: none of these; transactions behave as if run one by one."
        }
      ]
    },
    {
      "id": "q155",
      "label": "Q155",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "What are the default isolation levels?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Postgres: READ COMMITTED. MySQL InnoDB: REPEATABLE READ. SQL Server: READ COMMITTED (snapshot-based RCSI optional). Oracle: READ COMMITTED."
        }
      ]
    },
    {
      "id": "q156",
      "label": "Q156",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "What is a deadlock and how do you handle it?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Two transactions each hold a lock the other needs. The database detects it and aborts one (the victim). Prevent by accessing rows and tables in a consistent order, keeping transactions short, indexing properly, and retrying on deadlock errors."
        }
      ]
    },
    {
      "id": "q157",
      "label": "Q157",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "Which lock types exist?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Shared (read) and exclusive (write); row, page or table granularity; intent locks; lock escalation. SELECT ... FOR UPDATE locks the selected rows until commit."
        }
      ]
    },
    {
      "id": "q158",
      "label": "Q158",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "Optimistic vs pessimistic concurrency?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Pessimistic locks first (FOR UPDATE). Optimistic uses a version column: UPDATE t SET qty = ?, version = version + 1 WHERE id = ? AND version = ? and checks that one row was affected."
        }
      ]
    },
    {
      "id": "q159",
      "label": "Q159",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "What is MVCC?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Multi-version concurrency control: readers see a snapshot while writers create new row versions, so readers do not block writers. Used by Postgres, InnoDB and Oracle; old versions need vacuum/purge."
        }
      ]
    },
    {
      "id": "q160",
      "label": "Q160",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "COMMIT, ROLLBACK, SAVEPOINT and autocommit?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "COMMIT makes changes permanent, ROLLBACK undoes them, SAVEPOINT allows partial rollback. In autocommit mode every statement is its own transaction; use BEGIN to group statements."
        }
      ]
    },
    {
      "id": "q161",
      "label": "Q161",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "What are the WAL, redo and undo logs?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Changes are written to a log before data pages. Redo replays committed work after a crash; undo reverses uncommitted work and supports old row versions."
        }
      ]
    },
    {
      "id": "q162",
      "label": "Q162",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "What is a lost update and how do you prevent it?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Two transactions read a value, each modifies it, and the later write overwrites the earlier. Prevent with an atomic update (SET qty = qty - 1), row locks, a version check, or SERIALIZABLE."
        }
      ]
    },
    {
      "id": "q163",
      "label": "Q163",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "How do you transfer money atomically?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "BEGIN;\nUPDATE accounts SET balance = balance - 100 WHERE id = 1 AND balance >= 100;\n-- if 0 rows affected: ROLLBACK and stop\nUPDATE accounts SET balance = balance + 100 WHERE id = 2;\nCOMMIT;"
        },
        {
          "type": "text",
          "text": "Lock accounts in id order across all transfers to avoid deadlocks."
        }
      ]
    },
    {
      "id": "q164",
      "label": "Q164",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "How do you make inserts idempotent?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Put a unique key (an idempotency key) on the row and use ON CONFLICT DO NOTHING / INSERT IGNORE, so retries are harmless."
        }
      ]
    },
    {
      "id": "q165",
      "label": "Q165",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "SQL vs NoSQL?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "SQL: structured schema, joins, ACID, strong consistency. NoSQL (key-value, document, column, graph): flexible schema, horizontal scale for specific access patterns, often eventual consistency. Choose by access patterns and consistency needs."
        }
      ]
    },
    {
      "id": "q166",
      "label": "Q166",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "What is replication and what is replication lag?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Changes flow from a primary to replicas (sync or async) for read scaling and failover. With async replication a replica can be behind, so a read right after a write may return stale data."
        }
      ]
    },
    {
      "id": "q167",
      "label": "Q167",
      "kind": "concepts",
      "group": "Transactions and Concurrency",
      "title": "Which backup types exist?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Full, incremental, differential; logical (pg_dump, mysqldump) vs physical; point-in-time recovery via WAL/binlog. Define RPO/RTO and test restores regularly."
        }
      ]
    },
    {
      "id": "q168",
      "label": "Q168",
      "kind": "concepts",
      "group": "Views, Procedures, Functions and Triggers",
      "title": "What is a view and why use one?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "A saved SELECT that stores no data. Uses: hide complexity, restrict columns or rows, keep a stable interface. Simple views can be updatable."
        }
      ]
    },
    {
      "id": "q169",
      "label": "Q169",
      "kind": "concepts",
      "group": "Views, Procedures, Functions and Triggers",
      "title": "Stored procedure vs function?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "A function returns a value or table and can be used inside SELECT; it generally cannot run transactions or have side effects. A procedure can perform DML, return multiple result sets, control transactions, and is called with CALL/EXEC."
        }
      ]
    },
    {
      "id": "q170",
      "label": "Q170",
      "kind": "concepts",
      "group": "Views, Procedures, Functions and Triggers",
      "title": "What are triggers and their downsides?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Code that runs automatically on INSERT/UPDATE/DELETE (BEFORE, AFTER, INSTEAD OF). Good for auditing. Downsides: hidden logic, hard to debug, performance cost, cascading effects."
        }
      ]
    },
    {
      "id": "q171",
      "label": "Q171",
      "kind": "concepts",
      "group": "Views, Procedures, Functions and Triggers",
      "title": "Why avoid cursors?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "They process row by row and are slow. Use set-based SQL instead; keep cursors only for genuinely procedural work."
        }
      ]
    },
    {
      "id": "q172",
      "label": "Q172",
      "kind": "concepts",
      "group": "Views, Procedures, Functions and Triggers",
      "title": "What is SQL injection and how do you prevent it?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Untrusted input concatenated into a SQL string. Prevent with parameterized queries or prepared statements, least-privilege database accounts, and never building dynamic SQL from raw input."
        }
      ]
    },
    {
      "id": "q173",
      "label": "Q173",
      "kind": "concepts",
      "group": "Views, Procedures, Functions and Triggers",
      "title": "What are prepared statements?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "The query is parsed and planned once, then executed with bound parameters. Gives security (no injection) and sometimes speed."
        }
      ]
    },
    {
      "id": "q174",
      "label": "Q174",
      "kind": "concepts",
      "group": "Views, Procedures, Functions and Triggers",
      "title": "Why can scalar user-defined functions be slow?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "They run per row and can block parallelism and optimizer rewrites (notably in older SQL Server). Prefer inline table-valued functions or plain expressions."
        }
      ]
    },
    {
      "id": "q175",
      "label": "Q175",
      "kind": "concepts",
      "group": "Views, Procedures, Functions and Triggers",
      "title": "How do you handle errors in SQL code?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "TRY...CATCH (SQL Server), EXCEPTION blocks (PL/pgSQL), DECLARE HANDLER (MySQL). Roll back on error and re-raise it."
        }
      ]
    },
    {
      "id": "q176",
      "label": "Q176",
      "kind": "concepts",
      "group": "Views, Procedures, Functions and Triggers",
      "title": "Table variable vs temp table vs CTE (SQL Server)?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Table variables have limited statistics and batch scope. Temp tables have statistics and indexes and live for the session. A CTE is just a named query, not stored."
        }
      ]
    },
    {
      "id": "q177",
      "label": "Q177",
      "kind": "concepts",
      "group": "Views, Procedures, Functions and Triggers",
      "title": "How do you schedule recurring SQL jobs?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "pg_cron, MySQL EVENT, SQL Server Agent, or an external orchestrator such as Airflow or cron."
        }
      ]
    },
    {
      "id": "q178",
      "label": "Q178",
      "kind": "concepts",
      "group": "Views, Procedures, Functions and Triggers",
      "title": "How do permissions work?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "GRANT/REVOKE privileges to roles, not individual users; follow least privilege; applications should never use a superuser account. Row-level security restricts rows per user."
        }
      ]
    },
    {
      "id": "q179",
      "label": "Q179",
      "kind": "concepts",
      "group": "Views, Procedures, Functions and Triggers",
      "title": "What is a sequence?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "A database object that generates unique numbers independent of any table (NEXTVAL). Gaps are normal after rollbacks or cached values."
        }
      ]
    },
    {
      "id": "q180",
      "label": "Q180",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "INTERSECT and EXCEPT?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "INTERSECT returns rows present in both queries; EXCEPT (MINUS in Oracle) returns rows in the first but not the second. Both remove duplicates by default. MySQL supports them from 8.0.31."
        }
      ]
    },
    {
      "id": "q181",
      "label": "Q181",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "How do you pivot and unpivot?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Portable pivot: conditional aggregation (Q62). SQL Server has PIVOT/UNPIVOT. Unpivot elsewhere with UNION ALL or CROSS JOIN LATERAL (VALUES ...)."
        }
      ]
    },
    {
      "id": "q182",
      "label": "Q182",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "How do you generate a series of dates?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Postgres: generate_series(DATE '2024-01-01', DATE '2024-12-31', INTERVAL '1 day'). Other engines: a recursive CTE."
        }
      ]
    },
    {
      "id": "q183",
      "label": "Q183",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "How do you query JSON?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Postgres: col->'a', col->>'a', JSONB @>. MySQL: JSON_EXTRACT, ->>. SQL Server: JSON_VALUE, OPENJSON."
        }
      ]
    },
    {
      "id": "q184",
      "label": "Q184",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "How do you find duplicates?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;"
        }
      ]
    },
    {
      "id": "q185",
      "label": "Q185",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "How do you compare a row with the previous row?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Use LAG. The self-join alternative (b.id = a.id - 1) breaks when ids have gaps."
        }
      ]
    },
    {
      "id": "q186",
      "label": "Q186",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "How do you show zero for missing dates in a report?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Build a calendar (generate_series or a date table), LEFT JOIN the facts, and COALESCE(SUM(amount), 0)."
        }
      ]
    },
    {
      "id": "q187",
      "label": "Q187",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "How do you group by week or month?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Postgres: DATE_TRUNC('month', d). MySQL: DATE_FORMAT(d, '%Y-%m'). SQL Server: DATEFROMPARTS(YEAR(d), MONTH(d), 1). Check how the week start is defined (ISO Monday vs Sunday)."
        }
      ]
    },
    {
      "id": "q188",
      "label": "Q188",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "How do you split or aggregate delimited strings?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "SQL Server: STRING_SPLIT. Postgres: unnest(string_to_array(col, ',')). MySQL: a recursive CTE or JSON trick. Storing lists in one column is a design smell."
        }
      ]
    },
    {
      "id": "q189",
      "label": "Q189",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "How do you delete millions of rows safely?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Delete in batches (DELETE ... LIMIT 10000 in a loop), keep transactions short, or partition and drop the partition. Watch log growth and replication lag. TRUNCATE if every row goes."
        }
      ]
    },
    {
      "id": "q190",
      "label": "Q190",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "Which SQL anti-patterns do interviewers look for?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "SELECT *, functions on indexed columns, NOT IN with NULLs, implicit conversions, correlated subqueries on big tables, missing foreign-key indexes, lists stored in a column, cursors, FLOAT for money."
        }
      ]
    },
    {
      "id": "q191",
      "label": "Q191",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "How do you bulk load data?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Postgres COPY, MySQL LOAD DATA INFILE, SQL Server BULK INSERT or bcp. For big loads, drop or disable indexes and rebuild after; otherwise batch multi-row inserts."
        }
      ]
    },
    {
      "id": "q192",
      "label": "Q192",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "What is an incremental load with a watermark?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Store the max updated_at of the last successful run, extract WHERE updated_at > :watermark, and upsert into the target. Use an overlap window for late data, handle deletes (soft-delete flags or CDC), and keep it idempotent so reruns are safe."
        }
      ]
    },
    {
      "id": "q193",
      "label": "Q193",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "Which data quality checks do you run in SQL?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Row counts against the source, NULL rates, duplicate keys, orphan foreign keys (anti-join), range and format checks, and freshness (MAX(updated_at))."
        }
      ]
    },
    {
      "id": "q194",
      "label": "Q194",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "How do you take a random sample?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Postgres: ORDER BY RANDOM() LIMIT n (slow on big tables) or TABLESAMPLE SYSTEM (1). MySQL: ORDER BY RAND(). SQL Server: TABLESAMPLE or ORDER BY NEWID()."
        }
      ]
    },
    {
      "id": "q195",
      "label": "Q195",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "What is a self-referencing foreign key?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "A FK pointing to the same table, e.g. employees.manager_id → employees.emp_id, with NULL for the top. Query trees with a recursive CTE."
        }
      ]
    },
    {
      "id": "q196",
      "label": "Q196",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "Database vs schema vs table, and INFORMATION_SCHEMA?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "A database contains schemas, a schema contains tables. INFORMATION_SCHEMA.TABLES and .COLUMNS expose metadata."
        }
      ]
    },
    {
      "id": "q197",
      "label": "Q197",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "Postgres vs MySQL vs SQL Server: key differences?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Postgres: rich types (JSONB, arrays), strict standards, extensions, MVCC with vacuum. MySQL: simple and fast for web workloads (InnoDB). SQL Server: T-SQL, strong tooling and enterprise integration. Syntax: LIMIT vs TOP, || vs CONCAT, identifier quoting."
        }
      ]
    },
    {
      "id": "q198",
      "label": "Q198",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "What does the query optimizer do?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Parses and rewrites the query, enumerates candidate plans, estimates cost from statistics, and picks the cheapest (cost-based optimization). Hints can override it."
        }
      ]
    },
    {
      "id": "q199",
      "label": "Q199",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "Data warehouse vs data lake vs lakehouse?",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "text",
          "text": "Warehouse: structured, schema-on-write, SQL analytics. Lake: raw files in any format, schema-on-read. Lakehouse: lake storage plus warehouse features such as ACID tables (Delta, Iceberg)."
        }
      ]
    },
    {
      "id": "q200",
      "label": "Q200",
      "kind": "concepts",
      "group": "Advanced and Miscellaneous",
      "title": "How do you approach an SQL interview problem?",
      "priority": true,
      "prompt": [],
      "solution": [
        {
          "type": "list",
          "text": "Restate the problem; ask about grain, duplicates, NULLs and ties."
        },
        {
          "type": "list",
          "text": "Identify the tables and keys."
        },
        {
          "type": "list",
          "text": "Build step by step with CTEs."
        },
        {
          "type": "list",
          "text": "Check edge cases: empty groups, NULLs, ties, time zones."
        },
        {
          "type": "list",
          "text": "Mention indexes and complexity at the end."
        }
      ]
    },
    {
      "id": "p1",
      "label": "P1",
      "kind": "problems",
      "group": "Easy",
      "title": "Second highest salary",
      "priority": false,
      "prompt": [
        {
          "type": "text",
          "text": "Return the second highest distinct salary, or NULL if it does not exist."
        }
      ],
      "solution": [
        {
          "type": "code",
          "text": "SELECT MAX(salary) AS second_highest\nFROM (SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk FROM employees) t\nWHERE rnk = 2;\n\n-- no window function\nSELECT (SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1) AS second_highest;"
        },
        {
          "type": "text",
          "text": "Note: MAX over an empty set and a scalar subquery both give NULL, which is the required result. Ties share a rank because of DENSE_RANK."
        }
      ]
    },
    {
      "id": "p2",
      "label": "P2",
      "kind": "problems",
      "group": "Easy",
      "title": "Employees who earn more than their manager",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT e.name\nFROM employees e JOIN employees m ON e.manager_id = m.emp_id\nWHERE e.salary > m.salary;"
        }
      ]
    },
    {
      "id": "p3",
      "label": "P3",
      "kind": "problems",
      "group": "Easy",
      "title": "Duplicate emails (person)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT email FROM person GROUP BY email HAVING COUNT(*) > 1;"
        }
      ]
    },
    {
      "id": "p4",
      "label": "P4",
      "kind": "problems",
      "group": "Easy",
      "title": "Customers who never placed an order",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT c.customer_id, c.name FROM customers c\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id);"
        }
      ]
    },
    {
      "id": "p5",
      "label": "P5",
      "kind": "problems",
      "group": "Easy",
      "title": "Headcount per department, including empty departments",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT d.dept_name, COUNT(e.emp_id) AS headcount\nFROM departments d LEFT JOIN employees e ON e.dept_id = d.dept_id\nGROUP BY d.dept_id, d.dept_name;"
        },
        {
          "type": "text",
          "text": "Note: COUNT(e.emp_id), not COUNT(*), so empty departments show 0."
        }
      ]
    },
    {
      "id": "p6",
      "label": "P6",
      "kind": "problems",
      "group": "Easy",
      "title": "Departments with at least 3 employees and average salary above 60000",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT dept_id, COUNT(*) AS headcount, AVG(salary) AS avg_salary\nFROM employees GROUP BY dept_id\nHAVING COUNT(*) >= 3 AND AVG(salary) > 60000;"
        }
      ]
    },
    {
      "id": "p7",
      "label": "P7",
      "kind": "problems",
      "group": "Easy",
      "title": "Top 5 customers by completed-order spend",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT c.customer_id, c.name, SUM(o.amount) AS total\nFROM customers c JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'completed'\nGROUP BY c.customer_id, c.name\nORDER BY total DESC\nLIMIT 5;"
        },
        {
          "type": "text",
          "text": "Note: LIMIT cuts ties arbitrarily. If the ask is 'top 5 spend values', use DENSE_RANK."
        }
      ]
    },
    {
      "id": "p8",
      "label": "P8",
      "kind": "problems",
      "group": "Easy",
      "title": "Orders placed in the last 30 days",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT * FROM orders WHERE order_date >= CURRENT_DATE - INTERVAL '30 days';"
        }
      ]
    },
    {
      "id": "p9",
      "label": "P9",
      "kind": "problems",
      "group": "Easy",
      "title": "Swap 'M' and 'F' with a single UPDATE (salary)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "UPDATE salary SET sex = CASE sex WHEN 'M' THEN 'F' WHEN 'F' THEN 'M' ELSE sex END;"
        }
      ]
    },
    {
      "id": "p10",
      "label": "P10",
      "kind": "problems",
      "group": "Easy",
      "title": "Delete duplicate rows, keep the lowest id (person)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "-- Postgres\nDELETE FROM person p USING person q WHERE p.email = q.email AND p.id > q.id;\n\n-- MySQL\nDELETE p FROM person p JOIN person q ON p.email = q.email AND p.id > q.id;"
        }
      ]
    },
    {
      "id": "p11",
      "label": "P11",
      "kind": "problems",
      "group": "Easy",
      "title": "Employees whose manager is not employee 5 (include those with no manager)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT * FROM employees WHERE manager_id <> 5 OR manager_id IS NULL;"
        },
        {
          "type": "text",
          "text": "Note: manager_id <> 5 alone drops NULL rows (three-valued logic)."
        }
      ]
    },
    {
      "id": "p12",
      "label": "P12",
      "kind": "problems",
      "group": "Easy",
      "title": "Products that were never sold",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT p.product_id, p.name FROM products p\nWHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id);"
        }
      ]
    },
    {
      "id": "p13",
      "label": "P13",
      "kind": "problems",
      "group": "Easy",
      "title": "Order count per status with percentage share",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT status, COUNT(*) AS cnt,\n       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS pct\nFROM orders GROUP BY status;"
        }
      ]
    },
    {
      "id": "p14",
      "label": "P14",
      "kind": "problems",
      "group": "Easy",
      "title": "Average order amount per month",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT DATE_TRUNC('month', order_date) AS month, AVG(amount) AS avg_amount\nFROM orders GROUP BY 1 ORDER BY 1;"
        }
      ]
    },
    {
      "id": "p15",
      "label": "P15",
      "kind": "problems",
      "group": "Easy",
      "title": "Employees who earn the maximum salary in their department",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT e.dept_id, e.name, e.salary FROM employees e\nWHERE e.salary = (SELECT MAX(salary) FROM employees WHERE dept_id = e.dept_id);"
        },
        {
          "type": "text",
          "text": "Note: returns all tied employees. A window version: MAX(salary) OVER (PARTITION BY dept_id) in a subquery."
        }
      ]
    },
    {
      "id": "p16",
      "label": "P16",
      "kind": "problems",
      "group": "Medium",
      "title": "Top 3 distinct salaries per department, with names",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT dept_id, name, salary FROM (\n  SELECT dept_id, name, salary,\n         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk\n  FROM employees) t\nWHERE rnk <= 3 ORDER BY dept_id, salary DESC;"
        },
        {
          "type": "text",
          "text": "Note: use ROW_NUMBER if you need exactly 3 employees regardless of ties."
        }
      ]
    },
    {
      "id": "p17",
      "label": "P17",
      "kind": "problems",
      "group": "Medium",
      "title": "Employees earning above their department's average",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT name, salary FROM (\n  SELECT name, salary, AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg FROM employees) t\nWHERE salary > dept_avg;"
        }
      ]
    },
    {
      "id": "p18",
      "label": "P18",
      "kind": "problems",
      "group": "Medium",
      "title": "Running total of daily sales",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT order_date, SUM(amount) AS daily,\n       SUM(SUM(amount)) OVER (ORDER BY order_date) AS running_total\nFROM orders GROUP BY order_date ORDER BY order_date;"
        }
      ]
    },
    {
      "id": "p19",
      "label": "P19",
      "kind": "problems",
      "group": "Medium",
      "title": "Users who logged in on 3 or more consecutive days (logins)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH d AS (SELECT DISTINCT user_id, login_date FROM logins),\ng AS (\n  SELECT user_id, login_date,\n         login_date - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date))::int AS grp\n  FROM d)\nSELECT DISTINCT user_id FROM g GROUP BY user_id, grp HAVING COUNT(*) >= 3;"
        },
        {
          "type": "text",
          "text": "Note: gaps and islands. Consecutive dates minus their row number give the same constant. MySQL: DATE_SUB(login_date, INTERVAL rn DAY)."
        }
      ]
    },
    {
      "id": "p20",
      "label": "P20",
      "kind": "problems",
      "group": "Medium",
      "title": "Month-over-month revenue growth %",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH m AS (SELECT DATE_TRUNC('month', order_date) AS month, SUM(amount) AS rev FROM orders GROUP BY 1)\nSELECT month, rev,\n       ROUND(100.0 * (rev - LAG(rev) OVER (ORDER BY month))\n             / NULLIF(LAG(rev) OVER (ORDER BY month), 0), 2) AS mom_pct\nFROM m ORDER BY month;"
        }
      ]
    },
    {
      "id": "p21",
      "label": "P21",
      "kind": "problems",
      "group": "Medium",
      "title": "Customers who bought every product in the 'Books' category (relational division)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT o.customer_id\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.order_id\nJOIN products p ON p.product_id = oi.product_id\nWHERE p.category = 'Books'\nGROUP BY o.customer_id\nHAVING COUNT(DISTINCT p.product_id) = (SELECT COUNT(*) FROM products WHERE category = 'Books');"
        }
      ]
    },
    {
      "id": "p22",
      "label": "P22",
      "kind": "problems",
      "group": "Medium",
      "title": "Second order of each customer",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT customer_id, order_id, order_date FROM (\n  SELECT o.*, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS rn\n  FROM orders o) t\nWHERE rn = 2;"
        }
      ]
    },
    {
      "id": "p23",
      "label": "P23",
      "kind": "problems",
      "group": "Medium",
      "title": "First and last order amount per customer in one row",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT DISTINCT customer_id,\n  FIRST_VALUE(amount) OVER (PARTITION BY customer_id ORDER BY order_date, order_id)           AS first_amount,\n  FIRST_VALUE(amount) OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS last_amount\nFROM orders;"
        },
        {
          "type": "text",
          "text": "Note: FIRST_VALUE with a reversed order avoids the LAST_VALUE frame trap (Q92)."
        }
      ]
    },
    {
      "id": "p24",
      "label": "P24",
      "kind": "problems",
      "group": "Medium",
      "title": "Next-day retention: share of users who logged in the day after their first login (logins)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH f AS (SELECT user_id, MIN(login_date) AS d0 FROM logins GROUP BY user_id)\nSELECT ROUND(COUNT(DISTINCT l.user_id) * 1.0 / COUNT(DISTINCT f.user_id), 3) AS d1_retention\nFROM f LEFT JOIN logins l ON l.user_id = f.user_id AND l.login_date = f.d0 + 1;"
        },
        {
          "type": "text",
          "text": "Note: MySQL uses DATE_ADD(f.d0, INTERVAL 1 DAY). The LEFT JOIN keeps users with no next-day login in the denominator."
        }
      ]
    },
    {
      "id": "p25",
      "label": "P25",
      "kind": "problems",
      "group": "Medium",
      "title": "Median salary (works in MySQL 8 too)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT AVG(salary) AS median FROM (\n  SELECT salary, ROW_NUMBER() OVER (ORDER BY salary) AS rn, COUNT(*) OVER () AS cnt\n  FROM employees) t\nWHERE rn IN (FLOOR((cnt + 1) / 2.0), CEIL((cnt + 1) / 2.0));"
        },
        {
          "type": "text",
          "text": "Note: Postgres shortcut: PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary)."
        }
      ]
    },
    {
      "id": "p26",
      "label": "P26",
      "kind": "problems",
      "group": "Medium",
      "title": "Pivot: 2024 revenue per category by quarter",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT p.category,\n  SUM(CASE WHEN EXTRACT(QUARTER FROM o.order_date) = 1 THEN oi.qty * oi.price ELSE 0 END) AS q1,\n  SUM(CASE WHEN EXTRACT(QUARTER FROM o.order_date) = 2 THEN oi.qty * oi.price ELSE 0 END) AS q2,\n  SUM(CASE WHEN EXTRACT(QUARTER FROM o.order_date) = 3 THEN oi.qty * oi.price ELSE 0 END) AS q3,\n  SUM(CASE WHEN EXTRACT(QUARTER FROM o.order_date) = 4 THEN oi.qty * oi.price ELSE 0 END) AS q4\nFROM orders o\nJOIN order_items oi ON oi.order_id = o.order_id\nJOIN products p ON p.product_id = oi.product_id\nWHERE o.order_date >= DATE '2024-01-01' AND o.order_date < DATE '2025-01-01'\nGROUP BY p.category;"
        }
      ]
    },
    {
      "id": "p27",
      "label": "P27",
      "kind": "problems",
      "group": "Medium",
      "title": "Managers with at least 5 direct reports",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT m.name\nFROM employees m JOIN employees e ON e.manager_id = m.emp_id\nGROUP BY m.emp_id, m.name\nHAVING COUNT(*) >= 5;"
        }
      ]
    },
    {
      "id": "p28",
      "label": "P28",
      "kind": "problems",
      "group": "Medium",
      "title": "Pairs of employees in the same department with the same salary",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT a.name AS emp1, b.name AS emp2, a.dept_id, a.salary\nFROM employees a\nJOIN employees b ON a.dept_id = b.dept_id AND a.salary = b.salary AND a.emp_id < b.emp_id;"
        },
        {
          "type": "text",
          "text": "Note: a.emp_id < b.emp_id removes self-pairs and mirrored duplicates."
        }
      ]
    },
    {
      "id": "p29",
      "label": "P29",
      "kind": "problems",
      "group": "Medium",
      "title": "Products most often bought together (pairs)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT a.product_id AS p1, b.product_id AS p2, COUNT(*) AS times_together\nFROM order_items a\nJOIN order_items b ON a.order_id = b.order_id AND a.product_id < b.product_id\nGROUP BY a.product_id, b.product_id\nORDER BY times_together DESC\nLIMIT 10;"
        }
      ]
    },
    {
      "id": "p30",
      "label": "P30",
      "kind": "problems",
      "group": "Medium",
      "title": "Smallest set of customers that makes up 80% of revenue (Pareto)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH t AS (SELECT customer_id, SUM(amount) AS rev FROM orders GROUP BY customer_id),\nc AS (\n  SELECT customer_id, rev,\n         SUM(rev) OVER (ORDER BY rev DESC, customer_id) AS cum,\n         SUM(rev) OVER () AS total\n  FROM t)\nSELECT customer_id, rev FROM c WHERE cum - rev < 0.8 * total;"
        },
        {
          "type": "text",
          "text": "Note: cum - rev is the total before this customer, so the customer who crosses 80% is included."
        }
      ]
    },
    {
      "id": "p31",
      "label": "P31",
      "kind": "problems",
      "group": "Medium",
      "title": "Department with the highest average salary (include ties)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH a AS (SELECT dept_id, AVG(salary) AS avg_sal FROM employees GROUP BY dept_id)\nSELECT dept_id, avg_sal FROM a WHERE avg_sal = (SELECT MAX(avg_sal) FROM a);"
        }
      ]
    },
    {
      "id": "p32",
      "label": "P32",
      "kind": "problems",
      "group": "Medium",
      "title": "Bucket customers by number of orders (0, 1, 2–5, 6+)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT CASE WHEN cnt = 0 THEN '0' WHEN cnt = 1 THEN '1'\n            WHEN cnt <= 5 THEN '2-5' ELSE '6+' END AS bucket,\n       COUNT(*) AS customers\nFROM (SELECT c.customer_id, COUNT(o.order_id) AS cnt\n      FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id\n      GROUP BY c.customer_id) t\nGROUP BY 1;"
        }
      ]
    },
    {
      "id": "p33",
      "label": "P33",
      "kind": "problems",
      "group": "Medium",
      "title": "Daily cancellation rate",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT order_date,\n       ROUND(100 * AVG(CASE WHEN status = 'cancelled' THEN 1.0 ELSE 0 END), 2) AS cancel_pct\nFROM orders GROUP BY order_date ORDER BY order_date;"
        }
      ]
    },
    {
      "id": "p34",
      "label": "P34",
      "kind": "problems",
      "group": "Medium",
      "title": "Find missing ids in a sequence (table t(id))",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT id + 1 AS gap_start, next_id - 1 AS gap_end\nFROM (SELECT id, LEAD(id) OVER (ORDER BY id) AS next_id FROM t) x\nWHERE next_id - id > 1;"
        }
      ]
    },
    {
      "id": "p35",
      "label": "P35",
      "kind": "problems",
      "group": "Medium",
      "title": "Rolling 7-day average revenue, with gaps in the dates",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH d AS (SELECT order_date, SUM(amount) AS rev FROM orders GROUP BY order_date)\nSELECT order_date, rev,\n       AVG(rev) OVER (ORDER BY order_date\n                      RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW) AS avg_7d\nFROM d;"
        },
        {
          "type": "text",
          "text": "Note: interval RANGE frames need Postgres 11+. It averages only the days that exist; left-join a calendar first if zero-revenue days should count."
        }
      ]
    },
    {
      "id": "p36",
      "label": "P36",
      "kind": "problems",
      "group": "Hard",
      "title": "Daily active users and rolling 7-day active users (events)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH days AS (SELECT DISTINCT ts::date AS d FROM events)\nSELECT d.d,\n       COUNT(DISTINCT CASE WHEN e.ts::date = d.d THEN e.user_id END) AS dau,\n       COUNT(DISTINCT e.user_id) AS wau\nFROM days d\nJOIN events e ON e.ts::date BETWEEN d.d - 6 AND d.d\nGROUP BY d.d ORDER BY d.d;"
        },
        {
          "type": "text",
          "text": "Note: DISTINCT is not allowed inside window functions, so use a range self-join."
        }
      ]
    },
    {
      "id": "p37",
      "label": "P37",
      "kind": "problems",
      "group": "Hard",
      "title": "Sessionization: a new session starts after 30 minutes of inactivity (events)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH flagged AS (\n  SELECT user_id, ts,\n         CASE WHEN LAG(ts) OVER (PARTITION BY user_id ORDER BY ts) IS NULL\n                OR ts - LAG(ts) OVER (PARTITION BY user_id ORDER BY ts) > INTERVAL '30 minutes'\n              THEN 1 ELSE 0 END AS new_session\n  FROM events),\nnumbered AS (\n  SELECT *, SUM(new_session) OVER (PARTITION BY user_id ORDER BY ts) AS session_id FROM flagged)\nSELECT user_id, session_id, MIN(ts) AS start_ts, MAX(ts) AS end_ts, COUNT(*) AS event_count\nFROM numbered GROUP BY user_id, session_id;"
        },
        {
          "type": "text",
          "text": "Note: flag the boundaries, then a running SUM of the flags numbers the sessions. This pattern solves most 'group consecutive rows' problems."
        }
      ]
    },
    {
      "id": "p38",
      "label": "P38",
      "kind": "problems",
      "group": "Hard",
      "title": "Longest consecutive-day login streak per user (logins)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH d AS (SELECT DISTINCT user_id, login_date FROM logins),\ng AS (\n  SELECT user_id, login_date,\n         login_date - (ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date))::int AS grp\n  FROM d),\ns AS (SELECT user_id, grp, COUNT(*) AS streak FROM g GROUP BY user_id, grp)\nSELECT user_id, MAX(streak) AS longest_streak FROM s GROUP BY user_id;"
        }
      ]
    },
    {
      "id": "p39",
      "label": "P39",
      "kind": "problems",
      "group": "Hard",
      "title": "All direct and indirect reports of employee 7, with level",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH RECURSIVE r AS (\n  SELECT emp_id, name, manager_id, 1 AS lvl FROM employees WHERE manager_id = 7\n  UNION ALL\n  SELECT e.emp_id, e.name, e.manager_id, r.lvl + 1\n  FROM employees e JOIN r ON e.manager_id = r.emp_id\n)\nSELECT * FROM r ORDER BY lvl, name;"
        }
      ]
    },
    {
      "id": "p40",
      "label": "P40",
      "kind": "problems",
      "group": "Hard",
      "title": "Merge overlapping bookings per room (bookings(room, start_ts, end_ts))",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH o AS (\n  SELECT room, start_ts, end_ts,\n         MAX(end_ts) OVER (PARTITION BY room ORDER BY start_ts, end_ts\n                           ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS prev_max_end\n  FROM bookings),\nf AS (\n  SELECT *, CASE WHEN prev_max_end IS NULL OR start_ts > prev_max_end THEN 1 ELSE 0 END AS new_grp FROM o),\ng AS (\n  SELECT *, SUM(new_grp) OVER (PARTITION BY room ORDER BY start_ts, end_ts) AS grp FROM f)\nSELECT room, MIN(start_ts) AS start_ts, MAX(end_ts) AS end_ts FROM g GROUP BY room, grp;"
        },
        {
          "type": "text",
          "text": "Note: a booking starts a new block only if it begins after every earlier end. Touching intervals merge here; change > to >= to keep them separate."
        }
      ]
    },
    {
      "id": "p41",
      "label": "P41",
      "kind": "problems",
      "group": "Hard",
      "title": "Maximum number of concurrent sessions (sessions(start_ts, end_ts))",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH e AS (\n  SELECT start_ts AS ts, 1 AS delta FROM sessions\n  UNION ALL\n  SELECT end_ts, -1 FROM sessions)\nSELECT MAX(running) AS max_concurrent\nFROM (SELECT SUM(delta) OVER (ORDER BY ts, delta) AS running FROM e) t;"
        },
        {
          "type": "text",
          "text": "Note: sorting by ts, delta processes an end before a start at the same instant, so back-to-back sessions do not count as overlapping."
        }
      ]
    },
    {
      "id": "p42",
      "label": "P42",
      "kind": "problems",
      "group": "Hard",
      "title": "Top 2 products per category by revenue, with share of the category",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH r AS (\n  SELECT p.category, p.product_id, p.name, SUM(oi.qty * oi.price) AS rev\n  FROM order_items oi JOIN products p ON p.product_id = oi.product_id\n  GROUP BY p.category, p.product_id, p.name),\nx AS (\n  SELECT *, DENSE_RANK() OVER (PARTITION BY category ORDER BY rev DESC) AS rnk,\n         100.0 * rev / SUM(rev) OVER (PARTITION BY category) AS share_pct\n  FROM r)\nSELECT category, name, rev, ROUND(share_pct, 1) AS share_pct FROM x WHERE rnk <= 2;"
        },
        {
          "type": "text",
          "text": "Note: the share is computed before the rank filter, so it is the share of the whole category."
        }
      ]
    },
    {
      "id": "p43",
      "label": "P43",
      "kind": "problems",
      "group": "Hard",
      "title": "Funnel: view → cart → purchase, in order (events with event_type values 'view', 'cart', 'purchase')",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH s AS (\n  SELECT user_id,\n         MIN(ts) FILTER (WHERE event_type = 'view')     AS t_view,\n         MIN(ts) FILTER (WHERE event_type = 'cart')     AS t_cart,\n         MIN(ts) FILTER (WHERE event_type = 'purchase') AS t_buy\n  FROM events GROUP BY user_id)\nSELECT COUNT(*) FILTER (WHERE t_view IS NOT NULL)                      AS viewed,\n       COUNT(*) FILTER (WHERE t_cart > t_view)                         AS carted,\n       COUNT(*) FILTER (WHERE t_cart > t_view AND t_buy > t_cart)      AS purchased\nFROM s;"
        },
        {
          "type": "text",
          "text": "Note: FILTER is Postgres; elsewhere use MIN(CASE WHEN event_type = 'view' THEN ts END). Divide each step by the previous one for conversion rates."
        }
      ]
    },
    {
      "id": "p44",
      "label": "P44",
      "kind": "problems",
      "group": "Hard",
      "title": "Cohort retention by signup month",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH a AS (\n  SELECT c.customer_id, DATE_TRUNC('month', c.signup_date) AS cohort,\n         (EXTRACT(YEAR FROM o.order_date) - EXTRACT(YEAR FROM c.signup_date)) * 12\n         + EXTRACT(MONTH FROM o.order_date) - EXTRACT(MONTH FROM c.signup_date) AS month_n\n  FROM customers c JOIN orders o ON o.customer_id = c.customer_id),\nsz AS (SELECT DATE_TRUNC('month', signup_date) AS cohort, COUNT(*) AS n FROM customers GROUP BY 1)\nSELECT a.cohort, a.month_n,\n       COUNT(DISTINCT a.customer_id) AS active,\n       ROUND(100.0 * COUNT(DISTINCT a.customer_id) / sz.n, 1) AS retention_pct\nFROM a JOIN sz ON sz.cohort = a.cohort\nGROUP BY a.cohort, a.month_n, sz.n\nORDER BY a.cohort, a.month_n;"
        },
        {
          "type": "text",
          "text": "Note: the denominator is the full cohort size, not only those who ordered."
        }
      ]
    },
    {
      "id": "p45",
      "label": "P45",
      "kind": "problems",
      "group": "Hard",
      "title": "Forward-fill missing prices with the last known value (prices(day, price))",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH g AS (SELECT day, price, COUNT(price) OVER (ORDER BY day) AS grp FROM prices)\nSELECT day, FIRST_VALUE(price) OVER (PARTITION BY grp ORDER BY day) AS filled_price FROM g;"
        },
        {
          "type": "text",
          "text": "Note: COUNT(price) ignores NULLs, so each NULL shares a group with the last non-NULL row. Oracle and SQL Server 2022 offer IGNORE NULLS. If whole days are missing, join to a calendar first."
        }
      ]
    },
    {
      "id": "p46",
      "label": "P46",
      "kind": "problems",
      "group": "Hard",
      "title": "Top 10% spenders in each city",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH t AS (\n  SELECT c.city, c.customer_id, SUM(o.amount) AS spend\n  FROM customers c JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY c.city, c.customer_id),\nr AS (SELECT *, PERCENT_RANK() OVER (PARTITION BY city ORDER BY spend DESC) AS pr FROM t)\nSELECT city, customer_id, spend FROM r WHERE pr <= 0.10;"
        },
        {
          "type": "text",
          "text": "Note: NTILE(10) = 1 also works but forces equal-size buckets and splits ties."
        }
      ]
    },
    {
      "id": "p47",
      "label": "P47",
      "kind": "problems",
      "group": "Hard",
      "title": "First date each account's running balance went negative (txns(account_id, txn_id, txn_date, amount), credits positive, debits negative)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "WITH b AS (\n  SELECT account_id, txn_date,\n         SUM(amount) OVER (PARTITION BY account_id ORDER BY txn_date, txn_id) AS balance\n  FROM txns)\nSELECT account_id, MIN(txn_date) AS first_negative_date FROM b WHERE balance < 0 GROUP BY account_id;"
        }
      ]
    },
    {
      "id": "p48",
      "label": "P48",
      "kind": "problems",
      "group": "Hard",
      "title": "Load an SCD Type 2 dimension from a staging table",
      "priority": false,
      "prompt": [
        {
          "type": "text",
          "text": "Tables: dim_customer(customer_id, city, valid_from, valid_to, is_current) and stg_customer(customer_id, city). Run both statements in one transaction."
        }
      ],
      "solution": [
        {
          "type": "code",
          "text": "-- 1) close current rows whose attributes changed\nUPDATE dim_customer d\nSET valid_to = CURRENT_DATE, is_current = FALSE\nFROM stg_customer s\nWHERE d.customer_id = s.customer_id AND d.is_current AND d.city IS DISTINCT FROM s.city;\n\n-- 2) insert new versions and brand-new customers\nINSERT INTO dim_customer (customer_id, city, valid_from, valid_to, is_current)\nSELECT s.customer_id, s.city, CURRENT_DATE, DATE '9999-12-31', TRUE\nFROM stg_customer s\nLEFT JOIN dim_customer d ON d.customer_id = s.customer_id AND d.is_current\nWHERE d.customer_id IS NULL;"
        },
        {
          "type": "text",
          "text": "Note: after step 1 changed customers have no current row, so step 2 picks them up together with new customers. A single MERGE cannot both close the old row and insert the new one without staging a duplicate source row."
        }
      ]
    },
    {
      "id": "p49",
      "label": "P49",
      "kind": "problems",
      "group": "Hard",
      "title": "Users who bought product A and later bought product B (purchases(user_id, product_id, purchased_at))",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT user_id FROM purchases GROUP BY user_id\nHAVING MIN(CASE WHEN product_id = 'A' THEN purchased_at END)\n     < MAX(CASE WHEN product_id = 'B' THEN purchased_at END);"
        },
        {
          "type": "text",
          "text": "Note: single scan. If either product was never bought, the comparison is NULL and the user is excluded."
        }
      ]
    },
    {
      "id": "p50",
      "label": "P50",
      "kind": "problems",
      "group": "Hard",
      "title": "Friend recommendations: friends of friends who are not already friends (friends(user_id, friend_id) stored in both directions)",
      "priority": false,
      "prompt": [],
      "solution": [
        {
          "type": "code",
          "text": "SELECT f1.user_id, f2.friend_id AS recommended, COUNT(*) AS mutual_friends\nFROM friends f1\nJOIN friends f2 ON f2.user_id = f1.friend_id\nWHERE f2.friend_id <> f1.user_id\n  AND NOT EXISTS (\n    SELECT 1 FROM friends x WHERE x.user_id = f1.user_id AND x.friend_id = f2.friend_id)\nGROUP BY f1.user_id, f2.friend_id\nORDER BY f1.user_id, mutual_friends DESC;"
        },
        {
          "type": "text",
          "text": "Note: if friendships are stored in one direction only, first build both directions with SELECT user_id, friend_id FROM friends UNION ALL SELECT friend_id, user_id FROM friends."
        }
      ]
    }
  ]
};
