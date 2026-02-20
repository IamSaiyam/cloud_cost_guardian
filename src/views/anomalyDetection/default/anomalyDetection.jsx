import React, { useState } from "react";
import {
  Box,
  Flex,
  Text,
  Heading,
  Badge,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  Stack,
  Divider,
  List,
  ListItem,
  ListIcon,
  useColorModeValue,
  Icon,
  useToast,
  Button,
} from "@chakra-ui/react";
import {
  MdWarning,
  MdSecurity,
  MdMemory,
  MdTrendingUp,
  MdInfoOutline,
  MdCheckCircle,
  MdEmail,
  MdGroup,
  MdSend,
} from "react-icons/md";

import anomaliesData from "views/admin/data/anomalies.json";

/* ------------------ helpers ------------------ */

const severityColor = {
  High: "red",
  Medium: "orange",
  Low: "green",
};

const categoryIcon = {
  Security: MdSecurity,
  Performance: MdMemory,
  Attack: MdWarning,
  Cost: MdTrendingUp,
  Reliability: MdInfoOutline,
};

/* ------------------ component ------------------ */

export default function AnomalyDetection() {
  const [anomalies, setAnomalies] = useState(anomaliesData.anomalies);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });
  const toast = useToast();

  const bg = useColorModeValue("white", "navy.800");
  const muted = useColorModeValue("gray.600", "gray.400");
  const rowHoverBg = useColorModeValue("gray.50", "whiteAlpha.100");

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return {
          key,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key, direction: "asc" };
    });
  };

  const statusColor = {
    Open: "red",
    Notified: "blue",
    Mitigating: "orange",
  };

  const filteredAndSorted = React.useMemo(() => {
    let data = [...anomalies];

    // SEARCH
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter((a) =>
        [
          a.severity,
          a.type,
          a.category,
          a.resource,
          a.service,
          a.env,
          a.status,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }

    // SORT
    if (sortConfig.key) {
      data.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];

        if (aVal === undefined || bVal === undefined) return 0;

        if (typeof aVal === "string") {
          return sortConfig.direction === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }

        return sortConfig.direction === "asc"
          ? aVal > bVal ? 1 : -1
          : aVal < bVal ? 1 : -1;
      });
    }

    return data;
  }, [anomalies, search, sortConfig]);

  const sendNotification = (id) => {
    setAnomalies((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: "Notified", last_notified_at: new Date().toISOString() }
          : a
      )
    );

    setSelected((prev) =>
      prev && prev.id === id
        ? { ...prev, status: "Notified", last_notified_at: new Date().toISOString() }
        : prev
    );
  };



  const markAsMitigating = (id) => {
    setAnomalies((prev) =>
      prev.map((a) =>
        a.id === id && a.status === "Notified"
          ? { ...a, status: "Mitigating", mitigation_started_at: new Date().toISOString() }
          : a
      )
    );

    setSelected((prev) =>
      prev && prev.id === id && prev.status === "Notified"
        ? { ...prev, status: "Mitigating", mitigation_started_at: new Date().toISOString() }
        : prev
    );
  };

  // ✅ ADD THIS
  const handleNotifyOwner = (anomaly) => {
    if (!anomaly?.owner) return;

    toast({
      title: "Notification sent",
      description: `Anomaly details sent to ${anomaly.owner.name}`,
      status: "success",
      duration: 3000,
      isClosable: true,
    });

    // later → replace with real API call
    console.log("Notify payload:", {
      anomalyId: anomaly.id,
      resource: anomaly.resource,
      emails: anomaly.owner.emails,
      summary: anomaly.genai_summary,
      recommendations: anomaly.recommendations,
    });
  };

  return (
    <Box pt={{ base: "130px", md: "80px" }}>
      {/* HEADER */}
      <Flex
        mb="20px"
        align="center"
        justify="space-between"
        pl={{ base: "10px", md: "7px" }}
      >
        <Box>
          <Text fontSize="sm" color={muted}>
            AI-detected security, performance, cost & attack anomalies
          </Text>
        </Box>
      </Flex>

      <Flex mb="12px" justify="space-between" align="center">
      <Text fontWeight="600">Detected Anomalies</Text>

      <Box w={{ base: "100%", md: "280px" }}>
        <input
          style={{
            width: "100%",
            padding: "8px 12px",
            borderRadius: "8px",
            border: "1px solid #E2E8F0",
          }}
          placeholder="Search anomalies…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Box>
    </Flex>

      {/* TABLE */}
      <Box bg={bg} borderRadius="16px" p="16px" boxShadow="sm">
        <Table variant="simple" size="sm">
          <Thead>
            <Tr>
              <Th cursor="pointer" onClick={() => handleSort("severity")}>
                Severity {sortConfig.key === "severity" && (sortConfig.direction === "asc" ? "▲" : "▼")}
              </Th>
              <Th cursor="pointer" onClick={() => handleSort("type")}>
                Type {sortConfig.key === "type" && (sortConfig.direction === "asc" ? "▲" : "▼")}
              </Th>
              <Th cursor="pointer" onClick={() => handleSort("category")}>
                Category {sortConfig.key === "category" && (sortConfig.direction === "asc" ? "▲" : "▼")}
              </Th>
              <Th cursor="pointer" onClick={() => handleSort("resource")}>
                Resource {sortConfig.key === "resource" && (sortConfig.direction === "asc" ? "▲" : "▼")}
              </Th>
              <Th cursor="pointer" onClick={() => handleSort("service")}>
                Service {sortConfig.key === "service" && (sortConfig.direction === "asc" ? "▲" : "▼")}
              </Th>
              <Th cursor="pointer" onClick={() => handleSort("env")}>
                Env {sortConfig.key === "env" && (sortConfig.direction === "asc" ? "▲" : "▼")}
              </Th>
              <Th cursor="pointer" onClick={() => handleSort("detected_at")}>
                Detected {sortConfig.key === "detected_at" && (sortConfig.direction === "asc" ? "▲" : "▼")}
              </Th>
              <Th cursor="pointer" onClick={() => handleSort("status")}>
                Status {sortConfig.key === "status" && (sortConfig.direction === "asc" ? "▲" : "▼")}
              </Th>
            </Tr>
          </Thead>
          <Tbody>
            {filteredAndSorted.map((a) => (
              <Tr
                key={a.id}
                cursor="pointer"
                _hover={{ bg: rowHoverBg }}
                onClick={() => setSelected(a)}
              >
                <Td>
                  <Badge colorScheme={severityColor[a.severity]}> {a.severity} </Badge>
                </Td>

                <Td fontWeight="600">{a.type}</Td>

                <Td>
                  <Flex align="center" gap="6px">
                    <Icon
                      as={categoryIcon[a.category] || MdInfoOutline}
                    />
                    <Text>{a.category}</Text>
                  </Flex>
                </Td>

                <Td>{a.resource}</Td>
                <Td>{a.service}</Td>

                <Td>
                  <Badge variant="subtle">{a.env}</Badge>
                </Td>

                <Td fontSize="12px">
                  {new Date(a.detected_at).toLocaleString()}
                </Td>

                <Td>
                  <Badge colorScheme={statusColor[a.status]}>
                    {a.status}
                  </Badge>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>

      {/* DRAWER */}
      <Drawer
        isOpen={!!selected}
        placement="right"
        size="md"
        onClose={() => setSelected(null)}
      >
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader>
            {selected?.type}
            <Text fontSize="sm" color={muted}>
              {selected?.resource} • {selected?.service}
            </Text>
          </DrawerHeader>

          {selected && (
            <DrawerBody>
              <Stack spacing="16px">
                {/* META */}
                <Flex justify="space-between">
                  <Badge colorScheme={severityColor[selected.severity]}>
                    {selected.severity} Severity
                  </Badge>
                  <Badge>{selected.env}</Badge>
                </Flex>

                {/* GENAI SUMMARY */}
                <Box>
                  <Heading size="sm">🤖 AI Summary</Heading>
                  <Text mt="6px">{selected.genai_summary}</Text>
                </Box>

                <Divider />

                {/* OWNER */}
                <Box>
                  <Heading size="sm">👥 Owner</Heading>
                  <Flex mt="6px" align="center" gap="8px">
                    <Icon as={MdGroup} />
                    <Text fontWeight="600">{selected.owner?.name}</Text>
                  </Flex>

                  <Stack mt="4px" spacing="2px">
                    {selected.owner?.emails.map((email) => (
                      <Flex key={email} align="center" gap="6px">
                        <Icon as={MdEmail} color={muted} />
                        <Text fontSize="sm">{email}</Text>
                      </Flex>
                    ))}
                  </Stack>
                </Box>

                <Divider />

                {/* METRICS */}
                <Box>
                  <Heading size="sm">📊 Evidence</Heading>
                  <Stack mt="6px" spacing="4px">
                    {Object.entries(selected.metrics || {}).map(
                      ([k, v]) => (
                        <Flex key={k} justify="space-between">
                          <Text color={muted}>{k}</Text>
                          <Text fontWeight="600">{v}</Text>
                        </Flex>
                      )
                    )}
                  </Stack>
                </Box>

                <Divider />

                {/* SOURCES */}
                <Box>
                  <Heading size="sm">🔍 Detection Sources</Heading>
                  <Flex mt="6px" gap="8px" wrap="wrap">
                    {selected.source.map((s) => (
                      <Badge key={s} variant="outline">
                        {s}
                      </Badge>
                    ))}
                  </Flex>
                </Box>

                <Divider />

                {/* RECOMMENDATIONS */}
                <Box>
                  <Heading size="sm">🛠 Recommended Actions</Heading>
                  <List spacing="6px" mt="6px">
                    {selected.recommendations.map((r, i) => (
                      <ListItem key={i}>
                        <ListIcon
                          as={MdCheckCircle}
                          color="green.400"
                        />
                        {r}
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Stack>
              {/* NOTIFY OWNER */}
              <Divider />

              <Stack spacing="12px" mt="20px">
                {/* NOTIFY — always enabled */}
                <Button
                  colorScheme="blue"
                  w="100%"
                  onClick={() => sendNotification(selected.id)}
                >
                  Notify Owner / Team
                </Button>

                {/* MITIGATE — gated */}
                <Button
                  colorScheme="orange"
                  w="100%"
                  isDisabled={selected.status !== "Notified"}
                  onClick={() => markAsMitigating(selected.id)}
                >
                  Mark as Mitigating
                </Button>

                {selected.status === "Mitigating" && (
                  <Text
                    fontSize="sm"
                    color="orange.500"
                    textAlign="center"
                    fontWeight="600"
                  >
                    Mitigation in progress
                  </Text>
                )}
              </Stack>

              
            </DrawerBody>
          )}
        </DrawerContent>
      </Drawer>
    </Box>
  );
}
