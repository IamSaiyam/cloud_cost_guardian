// UserReportsEnhanced.jsx
import {
  Avatar,
  Badge,
  Box,
  Button,
  chakra,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  FormLabel,
  Grid,
  Heading,
  Icon,
  IconButton,
  Select,
  SimpleGrid,
  Spacer,
  Stack,
  Switch,
  Tag,
  TagLeftIcon,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useColorModeValue,
  useDisclosure,
  useToast,
  Tooltip,
  VStack
} from "@chakra-ui/react";
import React, { useMemo, useState, useEffect } from "react";
import {
  MdBarChart,
  MdAttachMoney,
  MdAddTask,
  MdFileCopy,
  MdTrendingUp,
  MdShowChart,
  MdInfoOutline,
  MdNotifications,
  MdPreview,
  MdPerson,
  MdWarning,
} from "react-icons/md";

import Usa from "assets/img/dashboards/usa.png";
import MiniCalendar from "components/calendar/MiniCalendar";
import MiniStatistics from "components/card/MiniStatistics";
import IconBox from "components/icons/IconBox";
import TotalSpent from "views/admin/default/components/TotalSpent";
// keep old imports in case used elsewhere
import tableDataCheck from "views/admin/default/variables/tableDataCheck.json";
// IMPORTANT: ensure this file points to the JSON you generated (two-month payload)
import cloudCostDataRaw from "views/admin/data/data.json";

export default function UserReportsEnhanced() {
  const cardBg = useColorModeValue("white", "navy.800");
  const toast = useToast();
  const drawer = useDisclosure();

  // UI state
  const [selectedMonthKey, setSelectedMonthKey] = useState(() => {
    const now = new Date();
    const a = new Date(now.getFullYear(), now.getMonth(), 1);
    return `${a.getFullYear()}-${a.getMonth()}`;
  });
  const [ownerFilter, setOwnerFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [simulateAutoFix, setSimulateAutoFix] = useState(false);

  // drawer state: selected cluster for preview
  const [selectedCluster, setSelectedCluster] = useState(null);

  // Normalize the imported static data into a single canonical shape.
  // This supports both:
  // 1) legacy { actual: [], optimized: [] } arrays, and
  // 2) new generated payload: { kpis, timeseries, calendar_events, clusters, anomalies }
  const canonical = useMemo(() => {
    const raw = cloudCostDataRaw || {};
    // if user supplied new payload with timeseries etc.
    if (raw.timeseries || raw.kpis || raw.clusters) {
      const timeseries = raw.timeseries || [];
      // build arrays of actual/optimized for compatibility with existing chart prop usage
      const actual = timeseries.map((r) => (typeof r.actual_cost !== "undefined" ? r.actual_cost : r.actual));
      const optimized = timeseries.map((r) => (typeof r.optimized_cost !== "undefined" ? r.optimized_cost : r.optimized));
      // labels of form "Jan 1"
      const labels = timeseries.map((r) => {
        const d = new Date(r.date);
        return d.toLocaleString("default", { month: "short", day: "numeric" });
      });
      // calendar map
      const calendarCosts = {};

      // 1️⃣ First: always populate calendar from timeseries (truth)
      timeseries.forEach((r) => {
        calendarCosts[r.date] = {
          actual:
            typeof r.actual_cost !== "undefined" ? r.actual_cost : r.actual,
          optimized:
            typeof r.optimized_cost !== "undefined" ? r.optimized_cost : r.optimized,
          type: null,
          severity: null,
          details: null,
        };
      });

      // 2️⃣ Then: overlay calendar_events metadata (NO cost override)
      (raw.calendar_events || []).forEach((ev) => {
        if (!calendarCosts[ev.date]) return;

        calendarCosts[ev.date] = {
          ...calendarCosts[ev.date],
          type: ev.type,
          severity: ev.severity,
          details: ev.details,
        };
      });
      // fallback: if no calendar events, create from timeseries
      if (Object.keys(calendarCosts).length === 0) {
        timeseries.forEach((r) => {
          calendarCosts[r.date] = { actual: typeof r.actual_cost !== "undefined" ? r.actual_cost : r.actual, type: r.anomaly_type || null, severity: r.anomaly_score && r.anomaly_score > 0.9 ? "high" : r.anomaly_score && r.anomaly_score > 0.75 ? "medium" : "low" };
        });
      }
      return {
        kpis: raw.kpis || {},
        labels,
        dates: timeseries.map((r) => r.date),
        actual,
        optimized,
        calendarCosts,
        clusters: raw.clusters || [],
        anomalies: raw.anomalies || [],
      };
    }

    // else assume older simple arrays format: { actual: [], optimized: [] }
    const actual = raw.actual || [];
    const optimized = raw.optimized || [];
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const labels = actual.map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d.toLocaleString("default", { month: "short", day: "numeric" });
    });
    const dates = actual.map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    });
    // fallback empty clusters/anomalies/kpis
    const clusters = [];
    const anomalies = [];
    const calendarCosts = {};
    dates.forEach((d, idx) => (calendarCosts[d] = { actual: actual[idx], optimized: optimized[idx] }));
    return { kpis: {}, labels, dates, actual, optimized, calendarCosts, clusters, anomalies };
  }, [cloudCostDataRaw]);

  // Build month options (we'll expose two months: current and next)
  const now = useMemo(() => new Date(), []);
  const { optionA, optionB } = useMemo(() => {
    const a = new Date(now.getFullYear(), now.getMonth(), 1);
    const b = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    return { optionA: a, optionB: b };
  }, [now]);

  const selectedMonth = useMemo(() => {
    const [y, m] = selectedMonthKey.split("-").map(Number);
    return new Date(y, m, 1);
  }, [selectedMonthKey]);

  const timeseries = useMemo(() => {
    return cloudCostDataRaw?.timeseries || [];
  }, []);

  // Build chart data only for selected month
  const chartDataForMonth = useMemo(() => {
    const year = selectedMonth.getFullYear();
    const month = selectedMonth.getMonth();

    const rows = timeseries.filter((r) => {
      const d = new Date(r.date);
      return d.getFullYear() === year && d.getMonth() === month;
    });

    const labels = rows.map((r) =>
      new Date(r.date).toLocaleString("default", {
        month: "short",
        day: "numeric",
      })
    );

    const actual = rows.map((r) => r.actual_cost);
    const optimized = rows.map((r) => r.optimized_cost);

    return {
      monthLabel: selectedMonth.toLocaleString("default", {
        month: "short",
        year: "numeric",
      }),
      labels,
      actual,
      optimized,
    };
  }, [timeseries, selectedMonth]);


  // calendar costs for selected month
  const calendarCostsForMonth = useMemo(() => {
    const year = selectedMonth.getFullYear();
    const month = selectedMonth.getMonth();
    const result = {};
    Object.entries(canonical.calendarCosts || {}).forEach(([dateStr, val]) => {
      const [y, m] = dateStr.split("-").map(Number);
      if (y === year && m - 1 === month) result[dateStr] = val;
    });
    return result;
  }, [canonical, selectedMonth]);

  // owners set for Owner filter
  const ownerOptions = useMemo(() => {
    const owners = new Map();
    (canonical.clusters || []).forEach((c) => {
      const name = c.owner?.name || (c.owner?.email || "Unknown");
      owners.set(name, true);
    });
    return ["All", ...Array.from(owners.keys())];
  }, [canonical]);

  useEffect(() => {
    console.log(
      "Chart month:",
      chartDataForMonth.monthLabel,
      "points:",
      chartDataForMonth.labels.length
    );
  }, [chartDataForMonth]);

  // table data filtered by owner/severity
  const tableData = useMemo(() => {
    const rows = (canonical.clusters || []).filter((c) => {
      if (ownerFilter !== "All") {
        const name = c.owner?.name || c.owner?.email || "Unknown";
        if (name !== ownerFilter) return false;
      }
      if (severityFilter !== "All") {
        // map severityFilter to anomaly_score threshold
        const s = severityFilter.toLowerCase();
        const score = c.anomaly_score || 0;
        if (s === "high" && score < 0.75) return false;
        if (s === "medium" && (score < 0.5 || score >= 0.75)) return false;
        if (s === "low" && score >= 0.5) return false;
      }
      return true;
    });
    return rows;
  }, [canonical, ownerFilter, severityFilter]);

  // local in-memory activity map so Notify increments and shows status
  const [localActivity, setLocalActivity] = useState(() => {
    const map = {};
    (canonical.clusters || []).forEach((c) => {
      map[c.id] = c.activity ? [...c.activity] : [];
    });
    return map;
  });

  function handleNotify(cluster) {
    // simulate Slack send
    toast({ title: `Notification sent to ${cluster.owner?.name || cluster.owner?.email}`, status: "success", duration: 2500, isClosable: true });
    const nowTs = new Date().toISOString();
    setLocalActivity((prev) => {
      const copy = { ...prev };
      copy[cluster.id] = copy[cluster.id] ? [...copy[cluster.id]] : [];
      copy[cluster.id].push({ ts: nowTs, actor: "user", action: "Notify", note: "Simulated Slack sent" });
      return copy;
    });
  }

  function handleApply(cluster) {
    if (!simulateAutoFix) {
      toast({ title: "Simulate Auto-Fixes is OFF", description: "Enable 'Simulate Auto-Fixes' toggle to simulate applying changes.", status: "info", duration: 3000, isClosable: true });
      return;
    }
    toast({ title: `Simulating apply for ${cluster.id}`, status: "info", duration: 1400 });
    // append applied action
    const nowTs = new Date().toISOString();
    setLocalActivity((prev) => {
      const copy = { ...prev };
      copy[cluster.id] = copy[cluster.id] ? [...copy[cluster.id]] : [];
      copy[cluster.id].push({ ts: nowTs, actor: "system", action: "Applied (simulated)", note: `Applied suggestion ${cluster.suggested_config}` });
      return copy;
    });
  }

  function openPreview(cluster) {
    setSelectedCluster(cluster);
    drawer.onOpen();
  }

  // list anomalies in selected month
  const anomaliesInMonth = useMemo(() => {
    const monthDates = Object.keys(calendarCostsForMonth || {});
    return (canonical.anomalies || []).filter((a) => monthDates.includes(a.detected_at.split("T")[0]));
  }, [canonical.anomalies, calendarCostsForMonth]);

  // small helper: render a simple sparkline-ish bar using avg CPU as width
  const SparkBar = ({ cpuAvg }) => {
    const bg = cpuAvg >= 75 ? "red.400" : cpuAvg >= 40 ? "yellow.400" : "green.300";
    const width = Math.max(6, Math.min(100, Math.round(cpuAvg)));
    return (
      <Box w="100px" h="10px" bg={useColorModeValue("gray.100", "navy.700")} borderRadius="6px" overflow="hidden">
        <Box h="100%" w={`${width}%`} bg={bg} />
      </Box>
    );
  };

  // LLM explanation mock (you can customize per cluster)
  const ClusterSummary = ({ cluster }) => (
    <Stack spacing="10px">
      <Box>
        <Text fontWeight="700">Observation</Text>
        <Text fontSize="14px" color="gray.600">
          Low utilization detected over the past 7 days.
        </Text>
        <Text fontSize="14px">
          <strong>Average CPU:</strong> {cluster.cpu_avg}%
        </Text>
      </Box>

      <Box>
        <Text fontWeight="700">Estimated Monthly Waste</Text>
        <Text fontSize="18px" fontWeight="700" color="red.500">
          ${cluster.potential_savings.toLocaleString()}
        </Text>
      </Box>

      <Box>
        <Text fontWeight="700">Recommended Action</Text>
        <Text fontSize="14px">
          Resize from <strong>{cluster.current_config}</strong>
        </Text>
        <Text fontSize="14px">
          to <strong>{cluster.suggested_config}</strong>
        </Text>
      </Box>

      <Box>
        <Text fontWeight="700">Confidence</Text>
        <Badge colorScheme="green" fontSize="0.85em">
          88%
        </Badge>
      </Box>

      <Box>
        <Text fontWeight="700">Next Steps</Text>
        <VStack align="start" spacing={1} fontSize="14px">
          <Text>1. Notify resource owner</Text>
          <Text>2. Resize compute nodes</Text>
          <Text>3. Enable auto-shutdown</Text>
        </VStack>
      </Box>
    </Stack>
  );

  // small KPI tooltip text map
  const kpiTooltips = {
    current_month_spend: "Total spend recorded for the current month across integrated clouds/services.",
    forecast_next_month: "An AI-informed forecast for next month’s spend based on historical trends.",
    projected_savings: "Estimated achievable savings if suggested optimizations are applied.",
    utilization_efficiency: "Percent of resources with average utilization above a practical threshold.",
    actions_identified: "Number of optimization actions the system has suggested.",
    active_resources: "Count of active cloud resources being monitored.",
  };

  return (
    <Box pt={{ base: "130px", md: "80px", xl: "80px" }}>
      {/* FILTER BAR */}
      <Box mb="20px" bg={cardBg} boxShadow="0 4px 10px rgba(0,0,0,0.05)" borderRadius="20px" p="16px">
        <Flex align="center" justify="space-between" flexWrap="wrap" gap="12px">
          <Box>
            <Heading size="sm">⚙️ Cluster Optimization Filters</Heading>
            <Text fontSize="12px" color="gray.500">Demo mode — client-side data only</Text>
          </Box>

          <Flex gap="10px" align="center" wrap="wrap">
            <Select placeholder="Select Project" w="180px" bg={useColorModeValue("gray.50", "navy.700")} borderRadius="10px" boxShadow="sm">
              <option>All Projects</option>
              <option>Analytics</option>
              <option>ML</option>
              <option>API</option>
            </Select>

            <Select placeholder="Select Service" w="180px" bg={useColorModeValue("gray.50", "navy.700")} borderRadius="10px" boxShadow="sm">
              <option>Compute</option>
              <option>Storage</option>
              <option>Database</option>
            </Select>

            <Select w="200px" value={selectedMonthKey} onChange={(e) => setSelectedMonthKey(e.target.value)}>
              <option value={`${optionA.getFullYear()}-${optionA.getMonth()}`}>{optionA.toLocaleString("default", { month: "long", year: "numeric" })}</option>
              <option value={`${optionB.getFullYear()}-${optionB.getMonth()}`}>{optionB.toLocaleString("default", { month: "long", year: "numeric" })}</option>
            </Select>

            <Select w="180px" value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)}>
              {ownerOptions.map((o) => <option key={o} value={o}>{o}</option>)}
            </Select>

            <Select w="140px" value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
              <option value="All">Severity</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </Select>

            <Flex align="center" gap="8px">
              <Text fontSize="13px">Simulate Auto-Fixes</Text>
              <Switch isChecked={simulateAutoFix} onChange={(e) => setSimulateAutoFix(e.target.checked)} />
            </Flex>
          </Flex>
        </Flex>
      </Box>

      {/* KPI CARDS */}
      <SimpleGrid columns={{ base: 1, md: 2, lg: 3, "2xl": 6 }} gap="20px" mb="20px">
        <MiniStatistics
          startContent={<IconBox w="56px" h="56px" bg="linear-gradient(90deg, #FF6B6B 0%, #FF8E53 100%)" icon={<Icon as={MdBarChart} color="white" w="28px" h="28px" />} />}
          name={<Flex align="center" gap="8px"><Text>Current Month Cloud Spend</Text><Tooltip label={kpiTooltips.current_month_spend}><Icon as={MdInfoOutline} color="gray.400" /></Tooltip></Flex>}
          value={`$${(canonical.kpis.current_month_spend || 245350.40).toLocaleString()}`}
          growth="+12% vs last month"
          growthColor="red.400"
        />

        <MiniStatistics
          startContent={<IconBox w="56px" h="56px" bg="linear-gradient(90deg, #FF8E53 0%, #FE6B8B 100%)" icon={<Icon as={MdAttachMoney} color="white" w="28px" h="28px" />} />}
          name={<Flex align="center" gap="8px"><Text>Forecasted Next Month Spend</Text><Tooltip label={kpiTooltips.forecast_next_month}><Icon as={MdInfoOutline} color="gray.400" /></Tooltip></Flex>}
          value={`$${(canonical.kpis.forecast_next_month || 284789.39).toLocaleString()}`}
          growth="+16% forecasted"
          growthColor="red.500"
        />

        <MiniStatistics
          startContent={<IconBox w="56px" h="56px" bg="linear-gradient(90deg, #11998e 0%, #38ef7d 100%)" icon={<Icon as={MdTrendingUp} color="white" w="28px" h="28px" />} />}
          name={<Flex align="center" gap="8px"><Text>Projected Savings (AI)</Text><Tooltip label={kpiTooltips.projected_savings}><Icon as={MdInfoOutline} color="gray.400" /></Tooltip></Flex>}
          value={`$${(canonical.kpis.projected_savings || 79045.34).toLocaleString()}`}
          growth="+23%"
          growthColor="green.400"
        />

        <MiniStatistics
          startContent={<IconBox w="56px" h="56px" bg="linear-gradient(90deg, #36D1DC 0%, #5B86E5 100%)" icon={<Icon as={MdShowChart} color="white" w="26px" h="26px" />} />}
          name={<Flex align="center" gap="8px"><Text>Utilization Efficiency</Text><Tooltip label={kpiTooltips.utilization_efficiency}><Icon as={MdInfoOutline} color="gray.400" /></Tooltip></Flex>}
          value={`${canonical.kpis.utilization_efficiency || 82}%`}
          growth="+4% improvement"
          growthColor="green.300"
        />

        <MiniStatistics
          startContent={<IconBox w="56px" h="56px" bg="linear-gradient(90deg, #4481EB 0%, #04BEFE 100%)" icon={<Icon as={MdAddTask} color="white" w="26px" h="26px" />} />}
          name={<Flex align="center" gap="8px"><Text>Optimization Actions Identified</Text><Tooltip label={kpiTooltips.actions_identified}><Icon as={MdInfoOutline} color="gray.400" /></Tooltip></Flex>}
          value={`${canonical.kpis.actions_identified || 15}`}
          growth="+3 new actions"
          growthColor="green.400"
        />

        <MiniStatistics
          startContent={<IconBox w="56px" h="56px" bg="linear-gradient(90deg, #667EEA 0%, #764BA2 100%)" icon={<Icon as={MdFileCopy} color="white" w="28px" h="28px" />} />}
          name={<Flex align="center" gap="8px"><Text>Active Cloud Resources</Text><Tooltip label={kpiTooltips.active_resources}><Icon as={MdInfoOutline} color="gray.400" /></Tooltip></Flex>}
          value={`${canonical.kpis.active_resources || 58}`}
          growth="+2 new resources"
          growthColor="blue.400"
        />
      </SimpleGrid>

      {/* CHART + CALENDAR ROW */}
      <SimpleGrid columns={{ base: 1, md: 2 }} spacing="20px" mb="30px" templateColumns={{ base: "1fr", md: "3fr 2fr" }}>
        <Box bg={cardBg} p="16px" borderRadius="12px" boxShadow="sm">
          <Flex align="center" mb="8px" gap="12px">
            <Text fontSize="xl" fontWeight="700" >
              {chartDataForMonth.monthLabel} — Cloud Cost Forecast
            </Text>
          </Flex>

          {chartDataForMonth.labels.length > 0 ? (
            <TotalSpent
              key={chartDataForMonth.monthLabel}                       // <-- force remount on month change
              labels={[...(chartDataForMonth.labels || [])]}           // <-- new array instances
              actual={[...(chartDataForMonth.actual || [])]}
              optimized={[...(chartDataForMonth.optimized || [])]}
            />
          ) : (
            <Text>No timeseries data for this month.</Text>
          )}
        </Box>

        <Box
          bg={cardBg}
          p="16px"
          borderRadius="12px"
          boxShadow="sm"
          overflow="hidden"
        >
          <Flex align="center" justify="space-between" mb="8px">
            <Text fontSize="xl" fontWeight="700" >
              Cloud Cost Calendar
            </Text>
            <Select size="sm" w="auto" placeholder="Show: All">
              <option value="all">All</option>
              <option value="spikes">Spikes</option>
              <option value="optimizations">Optimizations</option>
            </Select>
          </Flex>

          <MiniCalendar costData={calendarCostsForMonth} month={selectedMonth} />
        </Box>
      </SimpleGrid>

      {/* CLUSTER OPTIMIZATION TABLE */}
      <Box bg={cardBg} p="16px" borderRadius="12px" boxShadow="sm">
        <Flex align="center" mb="12px">
          <Heading size="sm">Cluster Optimization Report</Heading>
          <Spacer />
          <Button size="sm" onClick={() => {
            // quick-sum simulate export
            const totalSavings = (canonical.clusters || []).reduce((s, c) => s + (c.potential_savings || 0), 0);
            toast({ title: "Export (simulated)", description: `Total potential savings: $${totalSavings}`, status: "info", duration: 2500, isClosable: true });
          }}>Export report</Button>
        </Flex>

        <Table variant="simple" size="sm">
          <Thead>
            <Tr>
              <Th>Cluster</Th>
              <Th>Config</Th>
              <Th>Suggested</Th>
              <Th>CPU avg</Th>
              <Th>Mem avg</Th>
              <Th>Cost / mo</Th>
              <Th>Potential Savings</Th>
              <Th>Anomaly</Th>
              <Th>Owner</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {(tableData.length === 0 ? (canonical.clusters || []) : tableData).map((c) => {
              const activity = localActivity[c.id] || [];
              const lastAction = activity.length ? activity[activity.length - 1].action : c.status || "—";
              return (
                <Tr key={c.id}>
                  <Td>
                    <Flex gap="10px" align="center">
                      <Text fontWeight="600">{c.id}</Text>
                      <Text fontSize="12px" color="gray.500">{c.env}</Text>
                    </Flex>
                  </Td>
                  <Td>{c.current_config}</Td>
                  <Td color="blue.500" fontWeight="600">{c.suggested_config}</Td>
                  <Td><SparkBar cpuAvg={c.cpu_avg || 0} /></Td>
                  <Td>{c.mem_avg || "—"}%</Td>
                  <Td>${(c.monthly_cost || 0).toLocaleString()}</Td>
                  <Td><Badge colorScheme="green">${(c.potential_savings || 0).toLocaleString()}</Badge></Td>
                  <Td>
                    {c.anomaly_tags && c.anomaly_tags.length > 0 ? (
                      <Tag colorScheme={c.anomaly_score > 0.8 ? "red" : "orange"}>
                        {c.anomaly_tags.join(", ")} ({Math.round((c.anomaly_score || 0) * 100)}%)
                      </Tag>
                    ) : (
                      <Tag colorScheme="green">OK</Tag>
                    )}
                  </Td>
                  <Td>
                    <Flex gap="8px" align="center">
                      <Avatar size="xs" name={c.owner?.name} src={c.owner?.avatar} />
                      <Text fontSize="13px">{c.owner?.name}</Text>
                    </Flex>
                  </Td>
                  <Td><Text fontSize="13px">{lastAction}</Text></Td>
                  <Td>
                    <Stack direction="row" spacing="6px">
                      <Button size="xs" leftIcon={<Icon as={MdNotifications} />} onClick={() => handleNotify(c)}>Notify</Button>
                      <Button size="xs" leftIcon={<Icon as={MdPreview} />} variant="outline" onClick={() => openPreview(c)}>Preview</Button>
                      <Button size="xs" colorScheme="blue" onClick={() => handleApply(c)}>Apply</Button>
                    </Stack>
                  </Td>
                </Tr>
              );
            })}
          </Tbody>
        </Table>
      </Box>

      {/* DRAWER: Preview / LLM explanation mock */}
      <Drawer isOpen={drawer.isOpen} placement="right" onClose={() => drawer.onClose()} size="md">
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader>Recommendations — {selectedCluster?.id}</DrawerHeader>
          <DrawerBody>
            {selectedCluster ? (
              <Stack spacing="12px">
                <Flex align="center" justify="space-between">
                  <Box>
                    <Text fontSize="lg" fontWeight="700">{selectedCluster.id}</Text>
                    <Text fontSize="sm" color="gray.500">{selectedCluster.current_config} → {selectedCluster.suggested_config}</Text>
                  </Box>
                  <Box textAlign="right">
                    <Text fontSize="sm">Estimated Monthly Waste</Text>
                    <Heading size="md">${(selectedCluster.potential_savings || 0).toLocaleString()}</Heading>
                  </Box>
                </Flex>

                <Box>
                  <Heading size="sm">Summary</Heading>
                  <ClusterSummary cluster={selectedCluster} />
                </Box>

                <Box>
                  <Heading size="sm">Actions</Heading>
                  <Stack spacing="8px" mt="8px">
                    <Box>
                      <Text fontWeight="600">1. Resize workers</Text>
                      <Text fontSize="13px" color="gray.600">Run the console command to adjust node sizes for non-critical workloads.</Text>
                      <Button size="sm" mt="6px" onClick={() => {
                        toast({ title: "Command copied (simulated)", status: "success", duration: 1800 });
                      }}>Copy command</Button>
                    </Box>

                    <Box>
                      <Text fontWeight="600">2. Add idle auto-shutdown (2h)</Text>
                      <Text fontSize="13px" color="gray.600">Schedule cluster to stop after 2 hours of inactivity.</Text>
                      <Button size="sm" variant="outline" onClick={() => handleApply(selectedCluster)}>Apply (simulate)</Button>
                    </Box>

                    <Box>
                      <Text fontWeight="600">3. Notify owner</Text>
                      <Text fontSize="13px" color="gray.600">Send message to owner with these details.</Text>
                      <Button size="sm" colorScheme="teal" onClick={() => { handleNotify(selectedCluster); }}>{`Notify ${selectedCluster.owner?.name}`}</Button>
                    </Box>
                  </Stack>
                </Box>

                <Box>
                  <Heading size="sm">Activity Log</Heading>
                  <Stack spacing="6px" mt="6px">
                    {(localActivity[selectedCluster.id] || []).slice().reverse().map((a, idx) => (
                      <Flex key={idx} justify="space-between">
                        <Text fontSize="13px">{a.action} — {a.note}</Text>
                        <Text fontSize="12px" color="gray.500">{new Date(a.ts).toLocaleString()}</Text>
                      </Flex>
                    ))}
                    {((localActivity[selectedCluster.id] || []).length === 0) && <Text fontSize="13px" color="gray.500">No actions yet</Text>}
                  </Stack>
                </Box>
              </Stack>
            ) : (
              <Text>No cluster selected.</Text>
            )}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Box>
  );
}
