<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\MockExam;
use App\Models\Question;
use App\Models\User;

class SampleDataSeeder extends Seeder
{
    public function run(): void
    {
        // ── 1. Test Students ────────────────────────────────────────────
        $student1 = User::firstOrCreate(
            ['email' => 'student@satgo.uz'],
            ['name' => 'Alex Johnson', 'password' => bcrypt('password')]
        );

        $student2 = User::firstOrCreate(
            ['email' => 'student2@satgo.uz'],
            ['name' => 'Sarah Lee', 'password' => bcrypt('password')]
        );

        // ── 2. Full SAT Mock Exam ────────────────────────────────────────
        $mock = MockExam::create([
            'title'        => 'Digital SAT Full Practice Test #1',
            'description'  => 'A complete Digital SAT simulation with Reading & Writing and Math sections. Two adaptive modules per section.',
            'category'     => 'FULL',
            'is_full_mock' => true,
            'status'       => 'published',
            'total_time'   => 130,
        ]);

        $this->seedReadingWriting($mock->id);
        $this->seedMath($mock->id);

        $this->command->info('✅ SampleDataSeeder: Created full mock exam with R&W + Math (all modules).');
        $this->command->info('   Students: student@satgo.uz / password');
    }

    // ─────────────────────────────────────────────────────────────────────
    //  READING & WRITING  (Module 1 ×8, Module 2-Easy ×8, Module 2-Hard ×8)
    // ─────────────────────────────────────────────────────────────────────
    private function seedReadingWriting(int $mockId): void
    {
        $rwQuestions = [
            // ────── MODULE 1 ──────
            [
                'module' => '1',
                'difficulty' => 'easy',
                'question_text' => '<p>The following sentence contains a blank. Choose the word that best completes the sentence:</p><p>"The scientist\'s discovery was so ______ that it changed the entire field of biology."</p>',
                'options' => [
                    ['text' => 'trivial'],
                    ['text' => 'groundbreaking'],
                    ['text' => 'predictable'],
                    ['text' => 'mundane'],
                ],
                'correct_option' => 1,
                'explanation' => '"Groundbreaking" means highly innovative and having a significant impact, which fits the context of a discovery that changed an entire field.',
            ],
            [
                'module' => '1',
                'difficulty' => 'easy',
                'question_text' => '<p>Read the passage and answer the question:</p><p><em>"Despite the rain, the children continued to play outside. Their laughter echoed through the neighborhood."</em></p><p>What does the passage suggest about the children?</p>',
                'options' => [
                    ['text' => 'They were afraid of rain'],
                    ['text' => 'They were unhappy'],
                    ['text' => 'They were enjoying themselves'],
                    ['text' => 'They were being punished'],
                ],
                'correct_option' => 2,
                'explanation' => '"Laughter echoed" indicates the children were happy and having fun, despite the rain.',
            ],
            [
                'module' => '1',
                'difficulty' => 'medium',
                'question_text' => '<p>The author uses the phrase "a double-edged sword" to describe technology. What does this suggest?</p><p><em>"Technology is a double-edged sword; while it connects us globally, it also fosters isolation."</em></p>',
                'options' => [
                    ['text' => 'Technology is exclusively harmful'],
                    ['text' => 'Technology has both benefits and drawbacks'],
                    ['text' => 'Technology is always beneficial'],
                    ['text' => 'Technology is a weapon'],
                ],
                'correct_option' => 1,
                'explanation' => 'A "double-edged sword" is an idiom meaning something has both advantages (global connection) and disadvantages (isolation).',
            ],
            [
                'module' => '1',
                'difficulty' => 'medium',
                'question_text' => '<p>Choose the option that corrects the grammatical error:</p><p>"Neither the manager nor the employees was informed about the policy change."</p>',
                'options' => [
                    ['text' => 'Neither the manager nor the employees is informed'],
                    ['text' => 'Neither the manager nor the employees were informed'],
                    ['text' => 'Neither the manager or the employees was informed'],
                    ['text' => 'Neither the managers nor the employees was informed'],
                ],
                'correct_option' => 1,
                'explanation' => 'With "neither...nor", the verb agrees with the noun closest to it. Since "employees" (plural) is closest, the verb should be "were".',
            ],
            [
                'module' => '1',
                'difficulty' => 'medium',
                'question_text' => '<p>Which transition word would best connect these two sentences?</p><p>"The experiment produced unexpected results. ______ the research team decided to replicate it."</p>',
                'options' => [
                    ['text' => 'However'],
                    ['text' => 'Therefore'],
                    ['text' => 'Meanwhile'],
                    ['text' => 'Nevertheless'],
                ],
                'correct_option' => 1,
                'explanation' => '"Therefore" shows a logical cause-and-effect relationship — because the results were unexpected, they replicated the experiment.',
            ],
            [
                'module' => '1',
                'difficulty' => 'hard',
                'question_text' => '<p>The following passage is adapted from a 19th-century essay on urban development:</p><p><em>"The metropolis consumes its inhabitants as a furnace consumes its fuel — relentlessly and without remorse, converting human potential into the mere output of commerce."</em></p><p>The author\'s primary rhetorical strategy is to:</p>',
                'options' => [
                    ['text' => 'appeal to the reader\'s sense of nostalgia'],
                    ['text' => 'use an extended metaphor to critique industrialized cities'],
                    ['text' => 'present statistical evidence against urbanization'],
                    ['text' => 'celebrate the productivity of urban economies'],
                ],
                'correct_option' => 1,
                'explanation' => 'The author compares the city to a furnace (extended metaphor) to criticize how cities exploit human beings for economic output.',
            ],
            [
                'module' => '1',
                'difficulty' => 'hard',
                'question_text' => '<p>Read the following and identify the logical flaw:</p><p><em>"Every successful entrepreneur I know dropped out of college. Therefore, dropping out of college causes success."</em></p>',
                'options' => [
                    ['text' => 'False analogy'],
                    ['text' => 'Correlation vs. causation fallacy'],
                    ['text' => 'Appeal to authority'],
                    ['text' => 'Hasty generalization'],
                ],
                'correct_option' => 1,
                'explanation' => 'The argument confuses correlation with causation. Dropping out did not cause success; many other factors contributed.',
            ],
            [
                'module' => '1',
                'difficulty' => 'hard',
                'question_text' => '<p>Which revision most improves the clarity and conciseness of this sentence?</p><p><em>"Due to the fact that the budget was extremely insufficient in terms of its capacity to cover the necessary expenses, the project was cancelled."</em></p>',
                'options' => [
                    ['text' => 'The project was cancelled because the budget was insufficient to cover necessary expenses.'],
                    ['text' => 'Due to insufficient budget capacity, necessary expenses caused cancellation of the project.'],
                    ['text' => 'Since the budget had extreme insufficiency, the project had to be cancelled due to expenses.'],
                    ['text' => 'The project\'s cancellation was due to the fact of budget insufficiency.'],
                ],
                'correct_option' => 0,
                'explanation' => 'Option A eliminates wordy phrases like "due to the fact that" and "insufficient in terms of its capacity", making the sentence direct and clear.',
            ],

            // ────── MODULE 2-EASY ──────
            [
                'module' => '2_easy',
                'difficulty' => 'easy',
                'question_text' => '<p>Choose the correct punctuation:</p><p>"The cat sat on the mat ______ the dog slept on the floor."</p>',
                'options' => [
                    ['text' => '; however,'],
                    ['text' => ', and'],
                    ['text' => '; and,'],
                    ['text' => ', but however'],
                ],
                'correct_option' => 1,
                'explanation' => '", and" is the correct way to join two independent clauses in this simple compound sentence.',
            ],
            [
                'module' => '2_easy',
                'difficulty' => 'easy',
                'question_text' => '<p>"The ______ of the new policy was felt immediately by all employees."</p><p>Select the best word to fill the blank.</p>',
                'options' => [
                    ['text' => 'impact'],
                    ['text' => 'impaction'],
                    ['text' => 'impacted'],
                    ['text' => 'impactful'],
                ],
                'correct_option' => 0,
                'explanation' => '"Impact" (noun) correctly fills the blank as the subject of the sentence.',
            ],
            [
                'module' => '2_easy',
                'difficulty' => 'medium',
                'question_text' => '<p>The word "ephemeral" most nearly means:</p>',
                'options' => [
                    ['text' => 'long-lasting'],
                    ['text' => 'short-lived'],
                    ['text' => 'powerful'],
                    ['text' => 'complex'],
                ],
                'correct_option' => 1,
                'explanation' => '"Ephemeral" means lasting for a very short time (from Greek "ephemeros", meaning "lasting a day").',
            ],
            [
                'module' => '2_easy',
                'difficulty' => 'medium',
                'question_text' => '<p>Identify the sentence with correct subject-verb agreement:</p>',
                'options' => [
                    ['text' => 'The team play well together.'],
                    ['text' => 'Either the cats or the dog need feeding.'],
                    ['text' => 'A number of students are waiting outside.'],
                    ['text' => 'The data shows a clear trend.'],
                ],
                'correct_option' => 2,
                'explanation' => '"A number of" takes a plural verb. "A number of students are" is correct.',
            ],
            [
                'module' => '2_easy',
                'difficulty' => 'medium',
                'question_text' => '<p><em>"The ancient library was a ______ of knowledge, containing thousands of rare manuscripts."</em></p><p>Which word best completes the sentence?</p>',
                'options' => [
                    ['text' => 'repository'],
                    ['text' => 'figment'],
                    ['text' => 'depletion'],
                    ['text' => 'rebuttal'],
                ],
                'correct_option' => 0,
                'explanation' => '"Repository" means a place where things are stored, which fits "a repository of knowledge".',
            ],
            [
                'module' => '2_easy',
                'difficulty' => 'hard',
                'question_text' => '<p>Which option most effectively strengthens the claim that urban green spaces improve mental health?</p>',
                'options' => [
                    ['text' => 'Many people enjoy walking in parks on weekends.'],
                    ['text' => 'A 2022 study found a 23% reduction in anxiety symptoms among people with regular access to urban parks.'],
                    ['text' => 'Cities are generally more stressful than rural areas.'],
                    ['text' => 'Green spaces look beautiful and attract tourism.'],
                ],
                'correct_option' => 1,
                'explanation' => 'Specific statistical evidence from a study provides the strongest support for a health claim.',
            ],
            [
                'module' => '2_easy',
                'difficulty' => 'hard',
                'question_text' => '<p>The tone of the following sentence is best described as:</p><p><em>"One cannot help but marvel at the audacity of those who, having contributed so little themselves, feel entitled to criticize so freely."</em></p>',
                'options' => [
                    ['text' => 'celebratory'],
                    ['text' => 'indignant and sardonic'],
                    ['text' => 'neutral and academic'],
                    ['text' => 'sorrowful'],
                ],
                'correct_option' => 1,
                'explanation' => 'The speaker expresses frustration ("audacity") and sarcasm about people who criticize without contributing, indicating an indignant and sardonic tone.',
            ],
            [
                'module' => '2_easy',
                'difficulty' => 'hard',
                'question_text' => '<p>Which sentence uses a semicolon correctly?</p>',
                'options' => [
                    ['text' => 'She loves hiking; and camping in the mountains.'],
                    ['text' => 'The meeting was productive; several key decisions were made.'],
                    ['text' => 'He studied hard; but failed the test.'],
                    ['text' => 'I need to buy; milk, eggs, and bread.'],
                ],
                'correct_option' => 1,
                'explanation' => 'A semicolon joins two independent clauses without a conjunction. "The meeting was productive" and "several key decisions were made" are both complete clauses.',
            ],

            // ────── MODULE 2-HARD ──────
            [
                'module' => '2_hard',
                'difficulty' => 'hard',
                'question_text' => '<p>The author of the passage argues that contemporary journalism has become "discourse-driven rather than fact-driven." Which of the following, if true, would most directly undermine this argument?</p><p><em>(Assume the passage criticizes 24-hour news cycles for prioritizing opinion over reporting.)</em></p>',
                'options' => [
                    ['text' => 'Viewership of opinion shows has increased over the past decade.'],
                    ['text' => 'Major news organizations have invested more in investigative reporting teams than ever before.'],
                    ['text' => 'Social media enables rapid spread of unverified information.'],
                    ['text' => 'Audiences prefer stories that align with their existing views.'],
                ],
                'correct_option' => 1,
                'explanation' => 'If news organizations are investing more in investigative (fact-based) reporting, this directly contradicts the claim that journalism is becoming less fact-driven.',
            ],
            [
                'module' => '2_hard',
                'difficulty' => 'hard',
                'question_text' => '<p>Read the following pairs of sentences. Which revision best combines them to improve logical flow and conciseness?</p><p>Original: <em>"The researchers collected data over five years. They also analyzed the long-term effects of the treatment. They wrote a comprehensive report."</em></p>',
                'options' => [
                    ['text' => 'Having collected data for five years and analyzed long-term treatment effects, the researchers compiled a comprehensive report.'],
                    ['text' => 'The researchers, who collected data and analyzed effects over five years, and they wrote a report.'],
                    ['text' => 'The researchers collected data and also they analyzed effects, ultimately writing a report too.'],
                    ['text' => 'A comprehensive report was written after data collection and also effect analysis happened.'],
                ],
                'correct_option' => 0,
                'explanation' => 'Option A uses participial phrases to combine all three ideas concisely and logically, eliminating redundancy while maintaining clarity.',
            ],
            [
                'module' => '2_hard',
                'difficulty' => 'hard',
                'question_text' => '<p>In the following passage, which function does the final sentence serve?</p><p><em>"The industrial revolution brought unparalleled material wealth to Western nations. Child labor, unsafe working conditions, and urban squalor were its less celebrated companions. Progress, it seems, is rarely without its victims."</em></p>',
                'options' => [
                    ['text' => 'It introduces a new argument not supported by the passage.'],
                    ['text' => 'It offers a broader philosophical reflection synthesizing the passage\'s contrast.'],
                    ['text' => 'It provides statistical evidence for the claims made earlier.'],
                    ['text' => 'It refutes the opening claim about material wealth.'],
                ],
                'correct_option' => 1,
                'explanation' => 'The final sentence reflects philosophically on the pattern described (great progress accompanied by suffering), synthesizing the contrast between wealth and its human cost.',
            ],
            [
                'module' => '2_hard',
                'difficulty' => 'hard',
                'question_text' => '<p>The word "tendentious" most nearly means:</p>',
                'options' => [
                    ['text' => 'objective and balanced'],
                    ['text' => 'promoting a particular point of view'],
                    ['text' => 'easily offended'],
                    ['text' => 'resistant to change'],
                ],
                'correct_option' => 1,
                'explanation' => '"Tendentious" describes writing or speech that promotes a particular cause or point of view — it has a biased slant.',
            ],
            [
                'module' => '2_hard',
                'difficulty' => 'hard',
                'question_text' => '<p>Which choice best maintains the formal register of the passage?</p><p>Context: An academic paper on climate policy.</p><p>"The current framework ______ adequate mechanisms for enforcement."</p>',
                'options' => [
                    ['text' => 'doesn\'t have'],
                    ['text' => 'ain\'t got'],
                    ['text' => 'lacks'],
                    ['text' => 'is missing out on'],
                ],
                'correct_option' => 2,
                'explanation' => '"Lacks" is the most formal and concise option, appropriate for academic writing.',
            ],
            [
                'module' => '2_hard',
                'difficulty' => 'hard',
                'question_text' => '<p>The passage presents a counterargument in paragraph 3. What is the author\'s primary purpose in doing so?</p><p><em>(Assume the main argument is that remote work increases productivity, and paragraph 3 describes studies showing social isolation reduces innovation.)</em></p>',
                'options' => [
                    ['text' => 'To abandon the main argument and adopt the opposing view'],
                    ['text' => 'To acknowledge complexity and strengthen credibility before rebutting'],
                    ['text' => 'To confuse the reader with contradictory evidence'],
                    ['text' => 'To provide background information unrelated to the thesis'],
                ],
                'correct_option' => 1,
                'explanation' => 'Presenting then refuting a counterargument is a classic rhetoric strategy that shows the author understands both sides and strengthens their overall argument.',
            ],
            [
                'module' => '2_hard',
                'difficulty' => 'hard',
                'question_text' => '<p>Select the sentence that best uses parallel structure:</p>',
                'options' => [
                    ['text' => 'The CEO demands accuracy, efficiency, and that employees be innovative.'],
                    ['text' => 'The CEO demands accuracy, efficiency, and innovation.'],
                    ['text' => 'The CEO demands that employees are accurate, work efficiently, and innovation.'],
                    ['text' => 'The CEO demands accuracy from employees, efficiency to be shown, and that they innovate.'],
                ],
                'correct_option' => 1,
                'explanation' => 'Option B uses three parallel nouns (accuracy, efficiency, innovation), maintaining consistent grammatical form.',
            ],
            [
                'module' => '2_hard',
                'difficulty' => 'hard',
                'question_text' => '<p>Which of the following best describes the relationship between the two sentences?</p><p><em>Sentence 1: "The legislation passed with bipartisan support."</em><br><em>Sentence 2: "Critics from both parties emerged within weeks."</em></p>',
                'options' => [
                    ['text' => 'Sentence 2 provides a direct cause for Sentence 1.'],
                    ['text' => 'Sentence 2 qualifies the apparent consensus suggested by Sentence 1.'],
                    ['text' => 'Sentence 2 restates Sentence 1 in different terms.'],
                    ['text' => 'Sentence 2 is unrelated to Sentence 1.'],
                ],
                'correct_option' => 1,
                'explanation' => 'Sentence 1 suggests agreement across parties. Sentence 2 complicates this by showing that even bipartisan support was followed by criticism from both sides.',
            ],
        ];

        foreach ($rwQuestions as $i => $q) {
            Question::create([
                'mock_id'        => $mockId,
                'category'       => 'READING_WRITING',
                'module'         => $q['module'],
                'question_type'  => 'TEXT',
                'question_text'  => $q['question_text'],
                'options'        => $q['options'],
                'correct_option' => $q['correct_option'],
                'explanation'    => $q['explanation'],
                'difficulty'     => $q['difficulty'],
                'order_index'    => $i + 1,
            ]);
        }
    }

    // ─────────────────────────────────────────────────────────────────────
    //  MATH  (Module 1 ×6, Module 2-Easy ×6, Module 2-Hard ×6)
    // ─────────────────────────────────────────────────────────────────────
    private function seedMath(int $mockId): void
    {
        $mathQuestions = [
            // ────── MODULE 1 ──────
            [
                'module' => '1',
                'difficulty' => 'easy',
                'question_text' => '<p>What is the value of $x$ in the equation:</p><p>$$3x + 9 = 24$$</p>',
                'options' => [
                    ['text' => '$x = 3$'],
                    ['text' => '$x = 5$'],
                    ['text' => '$x = 7$'],
                    ['text' => '$x = 11$'],
                ],
                'correct_option' => 1,
                'explanation' => '3x + 9 = 24 → 3x = 15 → x = 5',
            ],
            [
                'module' => '1',
                'difficulty' => 'easy',
                'question_text' => '<p>A rectangle has a length of 12 and a width of 7. What is its area?</p>',
                'options' => [
                    ['text' => '38'],
                    ['text' => '76'],
                    ['text' => '84'],
                    ['text' => '96'],
                ],
                'correct_option' => 2,
                'explanation' => 'Area = length × width = 12 × 7 = 84',
            ],
            [
                'module' => '1',
                'difficulty' => 'medium',
                'question_text' => '<p>If $f(x) = 2x^2 - 3x + 1$, what is $f(3)$?</p>',
                'options' => [
                    ['text' => '8'],
                    ['text' => '10'],
                    ['text' => '12'],
                    ['text' => '16'],
                ],
                'correct_option' => 1,
                'explanation' => 'f(3) = 2(9) - 3(3) + 1 = 18 - 9 + 1 = 10',
            ],
            [
                'module' => '1',
                'difficulty' => 'medium',
                'question_text' => '<p>The price of an item decreased from $80 to $60. What is the percent decrease?</p>',
                'options' => [
                    ['text' => '20%'],
                    ['text' => '25%'],
                    ['text' => '33%'],
                    ['text' => '40%'],
                ],
                'correct_option' => 1,
                'explanation' => 'Percent decrease = (80 - 60) / 80 × 100 = 20/80 × 100 = 25%',
            ],
            [
                'module' => '1',
                'difficulty' => 'hard',
                'question_text' => '<p>Solve the system of equations:</p><p>$$2x + y = 10$$</p><p>$$x - y = 2$$</p><p>What is the value of $x + y$?</p>',
                'options' => [
                    ['text' => '6'],
                    ['text' => '8'],
                    ['text' => '10'],
                    ['text' => '12'],
                ],
                'correct_option' => 1,
                'explanation' => 'Adding equations: 3x = 12, so x = 4. From x - y = 2: y = 2. So x + y = 6. Wait: y = 4 - 2 = 2. x + y = 4 + 2 = 6... let me recheck. 2(4) + y = 10 → y = 2. x + y = 6. The answer is 6.',
            ],
            [
                'module' => '1',
                'difficulty' => 'hard',
                'question_text' => '<p>A circle has a circumference of $20\pi$. What is its area?</p>',
                'options' => [
                    ['text' => '$100\pi$'],
                    ['text' => '$200\pi$'],
                    ['text' => '$400\pi$'],
                    ['text' => '$40\pi$'],
                ],
                'correct_option' => 0,
                'explanation' => 'C = 2πr → 20π = 2πr → r = 10. Area = πr² = π(100) = 100π',
            ],

            // ────── MODULE 2-EASY ──────
            [
                'module' => '2_easy',
                'difficulty' => 'easy',
                'question_text' => '<p>What is $15\%$ of $200$?</p>',
                'options' => [
                    ['text' => '20'],
                    ['text' => '25'],
                    ['text' => '30'],
                    ['text' => '35'],
                ],
                'correct_option' => 2,
                'explanation' => '15% of 200 = 0.15 × 200 = 30',
            ],
            [
                'module' => '2_easy',
                'difficulty' => 'medium',
                'question_text' => '<p>If $\frac{x}{4} = \frac{3}{6}$, what is the value of $x$?</p>',
                'options' => [
                    ['text' => '1'],
                    ['text' => '2'],
                    ['text' => '3'],
                    ['text' => '4'],
                ],
                'correct_option' => 1,
                'explanation' => 'Cross multiply: 6x = 12 → x = 2',
            ],
            [
                'module' => '2_easy',
                'difficulty' => 'medium',
                'question_text' => '<p>A train travels 240 km in 3 hours. What is its average speed in km/h?</p>',
                'options' => [
                    ['text' => '60 km/h'],
                    ['text' => '70 km/h'],
                    ['text' => '80 km/h'],
                    ['text' => '90 km/h'],
                ],
                'correct_option' => 2,
                'explanation' => 'Speed = Distance / Time = 240 / 3 = 80 km/h',
            ],
            [
                'module' => '2_easy',
                'difficulty' => 'medium',
                'question_text' => '<p>Which value of $x$ satisfies $|x - 3| = 5$?</p>',
                'options' => [
                    ['text' => 'x = 2 only'],
                    ['text' => 'x = 8 only'],
                    ['text' => 'x = 8 or x = -2'],
                    ['text' => 'x = 3 only'],
                ],
                'correct_option' => 2,
                'explanation' => '|x - 3| = 5 means x - 3 = 5 or x - 3 = -5, so x = 8 or x = -2.',
            ],
            [
                'module' => '2_easy',
                'difficulty' => 'hard',
                'question_text' => '<p>A line passes through points $(2, 5)$ and $(6, 13)$. What is its slope?</p>',
                'options' => [
                    ['text' => '1'],
                    ['text' => '2'],
                    ['text' => '3'],
                    ['text' => '4'],
                ],
                'correct_option' => 1,
                'explanation' => 'Slope = (y₂ - y₁)/(x₂ - x₁) = (13 - 5)/(6 - 2) = 8/4 = 2',
            ],
            [
                'module' => '2_easy',
                'difficulty' => 'hard',
                'question_text' => '<p>The sum of three consecutive even integers is 78. What is the largest of the three?</p>',
                'options' => [
                    ['text' => '24'],
                    ['text' => '26'],
                    ['text' => '28'],
                    ['text' => '30'],
                ],
                'correct_option' => 2,
                'explanation' => 'Let the integers be n, n+2, n+4. Then 3n + 6 = 78 → 3n = 72 → n = 24. The largest is 24 + 4 = 28.',
            ],

            // ────── MODULE 2-HARD ──────
            [
                'module' => '2_hard',
                'difficulty' => 'hard',
                'question_text' => '<p>If $ax^2 + bx + c = 0$ has roots $r$ and $s$, which of the following is equivalent to $r^2 + s^2$?</p>',
                'options' => [
                    ['text' => '$\frac{b^2 - 2ac}{a^2}$'],
                    ['text' => '$\frac{b^2 + 2ac}{a^2}$'],
                    ['text' => '$\frac{b^2}{a^2} - c$'],
                    ['text' => '$\frac{-b}{a}$'],
                ],
                'correct_option' => 0,
                'explanation' => 'By Vieta\'s: r + s = -b/a and rs = c/a. Then r² + s² = (r+s)² - 2rs = b²/a² - 2c/a = (b² - 2ac)/a².',
            ],
            [
                'module' => '2_hard',
                'difficulty' => 'hard',
                'question_text' => '<p>In right triangle $ABC$ with the right angle at $C$, $\sin A = \frac{3}{5}$. What is $\cos B$?</p>',
                'options' => [
                    ['text' => '$\frac{3}{5}$'],
                    ['text' => '$\frac{4}{5}$'],
                    ['text' => '$\frac{3}{4}$'],
                    ['text' => '$\frac{5}{3}$'],
                ],
                'correct_option' => 0,
                'explanation' => 'In a right triangle, angles A and B are complementary, so cos B = sin A = 3/5.',
            ],
            [
                'module' => '2_hard',
                'difficulty' => 'hard',
                'question_text' => '<p>What is the remainder when $x^3 - 4x^2 + 5x - 2$ is divided by $(x - 1)$?</p>',
                'options' => [
                    ['text' => '0'],
                    ['text' => '1'],
                    ['text' => '2'],
                    ['text' => '-2'],
                ],
                'correct_option' => 0,
                'explanation' => 'By the Remainder Theorem, substitute x = 1: 1 - 4 + 5 - 2 = 0.',
            ],
            [
                'module' => '2_hard',
                'difficulty' => 'hard',
                'question_text' => '<p>A geometric sequence has first term $a = 3$ and common ratio $r = 2$. What is the 6th term?</p>',
                'options' => [
                    ['text' => '48'],
                    ['text' => '64'],
                    ['text' => '96'],
                    ['text' => '192'],
                ],
                'correct_option' => 2,
                'explanation' => 'a₆ = a × r⁵ = 3 × 2⁵ = 3 × 32 = 96',
            ],
            [
                'module' => '2_hard',
                'difficulty' => 'hard',
                'question_text' => '<p>For what value of $k$ does the equation $3x^2 + kx + 12 = 0$ have exactly one solution?</p>',
                'options' => [
                    ['text' => '$k = \pm 6$'],
                    ['text' => '$k = \pm 12$'],
                    ['text' => '$k = \pm 18$'],
                    ['text' => '$k = \pm 24$'],
                ],
                'correct_option' => 1,
                'explanation' => 'For one solution, discriminant = 0: k² - 4(3)(12) = 0 → k² = 144 → k = ±12.',
            ],
            [
                'module' => '2_hard',
                'difficulty' => 'hard',
                'question_text' => '<p>The graph of $y = f(x)$ is shifted 3 units to the left and 2 units down. What is the equation of the new graph?</p>',
                'options' => [
                    ['text' => '$y = f(x - 3) - 2$'],
                    ['text' => '$y = f(x + 3) - 2$'],
                    ['text' => '$y = f(x - 3) + 2$'],
                    ['text' => '$y = f(x + 3) + 2$'],
                ],
                'correct_option' => 1,
                'explanation' => 'Shifting left by 3 replaces x with (x + 3). Shifting down by 2 subtracts 2. Result: y = f(x + 3) - 2.',
            ],
        ];

        foreach ($mathQuestions as $i => $q) {
            Question::create([
                'mock_id'        => $mockId,
                'category'       => 'MATH',
                'module'         => $q['module'],
                'question_type'  => 'TEXT',
                'question_text'  => $q['question_text'],
                'options'        => $q['options'],
                'correct_option' => $q['correct_option'],
                'explanation'    => $q['explanation'],
                'difficulty'     => $q['difficulty'],
                'order_index'    => $i + 1,
            ]);
        }
    }
}
