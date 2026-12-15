# Routing


Two task types: building a tutorial, and fixing a wrong count in a shared skill. The routing table is small and is written down here before any rule text, because the fresh-agent tests are scored against it. Brief 1 tests the build task type: the Rule 2 read before planning, and the parallel-load read before spawning. Brief 2 tests the fix task type: the Rule 1 read when the work touches another session shared skill. The agent opens the Rule 1 reference, states the Rule 1 trigger, and sends the finding to the owning session. It does not plan a fix, because the fix is the owning session work.

- Read the Rule 2 reference before planning any first-time work. The read happens before the plan is written, not after. The build itself follows local-tutorial-pipeline.

- Read the Rule 1 reference when work touches another session or a shared skill. Touching means sending feedback, receiving feedback, handing work over, or changing a rule another session relies on.

- Read local-parallel-load before spawning agents. The caps there bound every multi-agent step, and no step spawns without a load check first.

- Open the Rule 2 reference first when the record does not show whether the work is first time, then decide. The when-in-doubt rule fires at the routing step, not only at the planning step. For the fix task type the Rule 1 read comes first and Rule 2 does not apply: do not search or plan a fix.

