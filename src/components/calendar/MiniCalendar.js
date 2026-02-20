import React, { useRef, useState, useEffect } from "react";
import {
  Box,
  Text,
  useColorModeValue,
  Flex,
  VStack,
} from "@chakra-ui/react";
import Card from "components/card/Card.js";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

/**
 * MiniCalendar (Compact, synced)
 * - Receives only the active month's cost data (map of ISO date -> { actual, optimized, type })
 * - Parent controls `month`
 * - Popup on day click shows Actual + Optimized + Savings (always)
 * - Tiles have equal size and minimal content; tinted background encodes spike/optimization
 */
export default function MiniCalendar({ costData = {}, month }) {
  const [selectedDate, setSelectedDate] = useState(month);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(e.target)) {
        setPopup((p) => ({ ...p, visible: false }));
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // popup state
  const [popup, setPopup] = useState({
    visible: false,
    left: 0,
    top: 0,
    dateStr: "",
    actual: null,
    optimized: null,
  });

  const wrapperRef = useRef(null);

  // when parent month changes, just update selected date
  useEffect(() => {
    setSelectedDate(month);
    setPopup((p) => ({ ...p, visible: false }));
  }, [month]);

  const textColor = useColorModeValue("secondaryGray.900", "white");
  const bgCard = useColorModeValue("white", "navy.800");
  const borderColor = useColorModeValue("gray.200", "whiteAlpha.200");
  const popupBg = useColorModeValue("white", "navy.800");

  // header "paster" color (light / dark)
  const headerPaster = useColorModeValue("rgba(59,130,246,0.08)", "rgba(59,130,246,0.12)");

  // Robust getter for actual/optimized values (supports different key names)
  const extractCosts = (dayData) => {
    if (!dayData) return { actual: null, optimized: null };
    const actual = dayData.actual ?? dayData.actual_cost ?? dayData.cost ?? null;
    const optimized = dayData.optimized ?? dayData.optimized_cost ?? dayData.opt ?? null;
    return { actual, optimized };
  };

  const handleDayClick = (date, event) => {
    const iso =
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
        date.getDate()
      ).padStart(2, "0")}`;

    const dayData = costData[iso];
    if (!dayData) {
      setPopup((p) => ({ ...p, visible: false }));
      return;
    }

    const tile = event.target.closest(".react-calendar__tile");
    if (!tile || !wrapperRef.current) {
      setPopup((p) => ({ ...p, visible: false }));
      return;
    }
    const wrapperRect = wrapperRef.current.getBoundingClientRect();
    const tileRect = tile.getBoundingClientRect();

    const { actual, optimized } = extractCosts(dayData);

    setPopup({
      visible: true,
      left: tileRect.left - wrapperRect.left + tileRect.width / 2,
      top: tileRect.top - wrapperRect.top,
      dateStr: iso,
      actual,
      optimized,
    });
  };

  // Compact tile content: show just the cost (short form) with minimal spacing
  const renderTileContent = ({ date, view }) => {
    if (view !== "month") return null;

    const iso =
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
        date.getDate()
      ).padStart(2, "0")}`;

    const dayData = costData[iso];
    if (!dayData) return null;

    const { actual, optimized } = extractCosts(dayData);
    if (typeof actual !== "number") return null;

    const diff =
      typeof optimized === "number" ? actual - optimized : 0;

    // 🟢 Optimization applied (past)
    if (dayData.type === "optimization" && diff > 0) {
      return (
        <Text
          fontSize="11px"
          fontWeight="700"
          mt="2px"
          lineHeight="1"
          color="green.700"
        >
          ↓ ${Math.round(diff / 1000)}k
        </Text>
      );
    }

    // 🔴 Missed opportunity or upcoming spike
    if (dayData.type === "spike" && diff > 0) {
      return (
        <Text
          fontSize="11px"
          fontWeight="700"
          mt="2px"
          lineHeight="1"
          color="red.600"
        >
          + ${Math.round(diff / 1000)}k
        </Text>
      );
    }

    // ⚪ Normal day
    return (
      <Text
        fontSize="12px"
        fontWeight="700"
        mt="2px"
        lineHeight="1"
      >
        ${Math.round(actual / 1000)}k
      </Text>
    );
  };

  return (
    <Card
      bg={bgCard}
      border="1px solid"
      borderColor={borderColor}
      borderRadius="2xl"
      p={4}
      w="100%"
      h="100%"
      overflow="hidden"
    >
      {/* Calendar */}
      <Box
        ref={wrapperRef}
        position="relative"
        w="100%"
        h="100%"
        minH="0"
        sx={{
          "& .react-calendar": {
            width: "100% !important",
            background: "transparent",
            border: "none",
            fontFamily: "inherit",
            boxSizing: "border-box",
            padding: "6px", // give some breathing room so header + weekdays align
          },

          /* NAVIGATION (month label): keep label, hide arrow buttons, add blue paster */
          "& .react-calendar__navigation": {
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            marginBottom: "12px",
            background: headerPaster,   // light blue paster
            borderRadius: "10px",
            padding: "8px 14px",
          },

          /* hide arrows only */
          "& .react-calendar__navigation__prev-button, \
          & .react-calendar__navigation__next-button, \
          & .react-calendar__navigation__prev2-button, \
          & .react-calendar__navigation__next2-button": {
            display: "none",
          },

          /* month text */
          "& .react-calendar__navigation__label": {
            fontSize: "15px",
            fontWeight: 700,
            color: useColorModeValue("#0F172A", "#E6EEF7"),
            pointerEvents: "none",     // disables clicking January → year view
            background: "transparent",
          },

          

          /* Weekday row: match days grid exactly so items align under weekdays */
          "& .react-calendar__month-view__weekdays": {
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: "12px",
            marginBottom: "6px",
          },
          "& .react-calendar__month-view__weekdays__weekday": {
            textAlign: "center",
            fontSize: "12px",
            fontWeight: 700,
            textTransform: "uppercase",
            color: useColorModeValue("#4B5563", "#CBD5E0"),
            padding: "6px 4px",
          },

          /* Days grid — same columns and gap as weekday row to perfectly align */
          "& .react-calendar__month-view__days": {
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: "12px", // match weekday gap so columns align vertically
            alignContent: "start",
          },

          /* Each tile (day) styling: consistent fixed height so rows align */
          "& .react-calendar__tile": {
            minHeight: "62px",
            maxHeight: "62px",
            borderRadius: "10px",
            border: "1px solid",
            borderColor: borderColor,
            padding: "6px 8px",
            textAlign: "left",
            color: useColorModeValue("#1A202C", "#FFFFFF"),
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-start",
            background: "transparent",
            transition: "all 0.12s ease",
            overflow: "hidden",
            boxSizing: "border-box",
          },
          "& .react-calendar__tile:disabled": {
            opacity: 0.6,
          },
          "& .react-calendar__tile--now": {
            borderColor: "blue.400",
          },
          "& .react-calendar__tile--active": {
            background: "transparent",
          },

          // ensure the date number (abbr) remains small and top-left
          "& .react-calendar__tile abbr": {
            fontSize: "12px",
            fontWeight: 600,
            marginBottom: "6px",
            display: "inline-block",
          },

          // subtle hover
          "& .react-calendar__tile:hover": {
            transform: "translateY(-2px)",
            boxShadow: "0 6px 18px rgba(15,23,42,0.06)",
          },
        }}
      >
        {/* inline CSS classes for tinting */}
        <style>
          {`
            /* slightly darker tints */
            .tile-spike {
              background: rgba(245, 101, 101, 0.16) !important;
            }
            .tile-opt {
              background: rgba(72, 187, 120, 0.14) !important;
            }
            /* keep label non-clickable in case react-calendar renders differently */
            .react-calendar__navigation__label { cursor: default; }
          `}
        </style>

        <Calendar
          value={selectedDate}
          activeStartDate={month}
          onClickDay={handleDayClick}
          tileContent={renderTileContent}
          // keep classes simple — render tint classes from tileClassName
          tileClassName={({ date, view }) => {
            if (view !== "month") return "";

            const iso =
              `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
                date.getDate()
              ).padStart(2, "0")}`;

            const dayData = costData[iso];
            if (!dayData) return "";

            if (dayData.type === "spike") return "tile-spike";
            if (dayData.type === "optimization") return "tile-opt";

            return "";
          }}
        />

        {/* Popup */}
        {popup.visible && (
          <Box
            position="absolute"
            left={`${popup.left}px`}
            top={`${popup.top}px`}
            transform="translate(-50%, -110%)"
            bg={popupBg}
            border="1px solid"
            borderColor={borderColor}
            borderRadius="md"
            p={3}
            minW="220px"
            zIndex={10}
            boxShadow="lg"
          >
            <VStack align="start" spacing={1}>
              <Text fontSize="sm" fontWeight="700">
                {popup.dateStr}
              </Text>

              <Text fontSize="sm">
                Actual: <strong>${popup.actual?.toLocaleString()}</strong>
              </Text>

              <Text fontSize="sm" color="green.500">
                Optimized:{" "}
                <strong>
                  $
                  {popup.optimized !== null && typeof popup.optimized !== "undefined"
                    ? popup.optimized.toLocaleString()
                    : "—"}
                </strong>
              </Text>

              {popup.actual && popup.optimized && (
                <Text fontSize="xs" color="gray.500">
                  Savings: ${Math.round((popup.actual - popup.optimized)).toLocaleString()}
                </Text>
              )}
            </VStack>
          </Box>
        )}
      </Box>
    </Card>
  );
}
