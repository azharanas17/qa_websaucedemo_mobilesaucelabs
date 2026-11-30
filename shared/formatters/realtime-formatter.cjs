
const { Formatter } = require('@cucumber/cucumber');

const STATUS_LABELS = {
  PASSED: 'PASS',
  FAILED: 'FAIL',
  AMBIGUOUS: 'FAIL',
  PENDING: 'PEND',
  UNDEFINED: 'UNDEF',
  SKIPPED: 'SKIP',
};

const STATUS_PRIORITY = {
  UNKNOWN: 0,
  PASSED: 1,
  SKIPPED: 2,
  PENDING: 3,
  UNDEFINED: 4,
  AMBIGUOUS: 5,
  FAILED: 6,
};

function getScenarioStatus(stepResults) {
  if (!stepResults.length) return 'UNKNOWN';

  return stepResults.reduce((worst, stepResult) => {
    const status = String(
      stepResult.status || 'UNKNOWN'
    ).toUpperCase();

    return (STATUS_PRIORITY[status] || 0) >
      (STATUS_PRIORITY[worst] || 0)
      ? status
      : worst;
  }, 'UNKNOWN');
}

class RealtimeFormatter extends Formatter {
  constructor(options) {
    super(options);

    this.pickleById = new Map();
    this.testCaseById = new Map();
    this.startedById = new Map();

    this.scenarioCount = 0;
    this.finishedCount = 0;

    this.counts = {
      PASS: 0,
      FAIL: 0,
      PEND: 0,
      UNDEF: 0,
      SKIP: 0,
      UNKNOWN: 0,
    };

    options.eventBroadcaster.on('envelope', (envelope) => {
      if (envelope.pickle) {
        this.pickleById.set(
          envelope.pickle.id,
          envelope.pickle
        );
      }

      if (envelope.testCase) {
        this.testCaseById.set(
          envelope.testCase.id,
          envelope.testCase
        );
      }

      // Scenario started
      if (envelope.testCaseStarted) {
        const started = envelope.testCaseStarted;

        const testCase = this.testCaseById.get(
          started.testCaseId
        );

        const pickle = testCase
          ? this.pickleById.get(testCase.pickleId)
          : undefined;

        this.startedById.set(started.id, {
          testCase,
          pickle,
          stepResults: [],
          failedSteps: new Set(),
        });

        this.scenarioCount += 1;

        const name = pickle
          ? pickle.name
          : 'Scenario';

        const uri = pickle ? pickle.uri : '';
        const location = uri ? `${uri} :: ` : '';

        process.stdout.write(
          `[RUN ] ${location}${name}\n`
        );
      }

      // Collect individual step results
      if (envelope.testStepFinished) {
        const finishedStep = envelope.testStepFinished;

        const context = this.startedById.get(
          finishedStep.testCaseStartedId
        );

        if (!context) return;

        const result = finishedStep.testStepResult || {};

        const status = String(
          result.status || 'UNKNOWN'
        ).toUpperCase();

        context.stepResults.push(result);

        // Display detailed information immediately on failure
        if (status === 'FAILED' || status === 'AMBIGUOUS') {
          const testStep = (
            context.testCase?.testSteps || []
          ).find(
            (step) => step.id === finishedStep.testStepId
          );

          const pickleStep = (
            testStep &&
            testStep.pickleStepId &&
            context.pickle
          )
            ? (context.pickle.steps || []).find(
                (step) => step.id === testStep.pickleStepId
              )
            : undefined;

          const stepName = pickleStep
            ? pickleStep.text
            : 'Hook / setup / teardown';

          const failureKey =
            finishedStep.testStepId ||
            `${stepName}:${context.failedSteps.size}`;

          if (!context.failedSteps.has(failureKey)) {
            context.failedSteps.add(failureKey);

            const scenarioName = context.pickle
              ? context.pickle.name
              : 'Scenario';

            process.stdout.write(
              `\n[FAIL] Step failed: ${stepName}\n`
            );

            process.stdout.write(
              `       Scenario: ${scenarioName}\n`
            );

            if (context.pickle?.uri) {
              process.stdout.write(
                `       Feature : ${context.pickle.uri}\n`
              );
            }

            if (result.message) {
              process.stdout.write('       Error:\n');

              for (
                const line of String(result.message)
                  .trim()
                  .split('\n')
              ) {
                process.stdout.write(
                  `         ${line}\n`
                );
              }
            }

            process.stdout.write('\n');
          }
        }
      }

      // Scenario finished: derive status from its steps
      if (envelope.testCaseFinished) {
        const finished = envelope.testCaseFinished;

        const context = this.startedById.get(
          finished.testCaseStartedId
        ) || {};

        const status = getScenarioStatus(
          context.stepResults || []
        );

        const label = STATUS_LABELS[status] || 'UNKNOWN';

        const name = context.pickle
          ? context.pickle.name
          : 'Scenario';

        this.finishedCount += 1;

        this.counts[label] =
          (this.counts[label] || 0) + 1;

        process.stdout.write(
          `[${label.padEnd(4)}] ${name}\n`
        );

        this.startedById.delete(
          finished.testCaseStartedId
        );
      }

      // Final execution progress
      if (envelope.testRunFinished) {
        const summary = Object.entries(this.counts)
          .filter(([, count]) => count > 0)
          .map(
            ([status, count]) => `${count} ${status}`
          )
          .join(' | ') || 'no scenarios';

        process.stdout.write(
          `\nExecution progress: ${this.finishedCount}/${this.scenarioCount} scenarios finished (${summary})\n`
        );
      }
    });
  }
}

module.exports = RealtimeFormatter;
