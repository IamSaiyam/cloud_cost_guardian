import React, { useMemo, useState } from "react";
import { Box, Text, useColorModeValue, Card, Flex, Icon } from "@chakra-ui/react";
import Calendar from "react-calendar";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import "react-calendar/dist/Calendar.css";

export default function Marketplace() {
  const [value, setValue] = useState(new Date());
  const textColor = useColorModeValue("secondaryGray.900", "white");
  const bgCard = useColorModeValue("white", "navy.800");
  const borderColor = useColorModeValue("gray.200", "whiteAlpha.200");

  // stable random costs for each date
  const costData = useMemo(() => {
    const map = {};
    const today = new Date();
    for (let i = -31; i <= 31; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const key = d.toLocaleDateString("en-CA");
      map[key] = `$${Math.floor(Math.random() * 200) + 50}`;
    }
    return map;
  }, []);

  const renderDayTile = ({ date, view }) => {
    if (view !== "month") return null;
    const dateStr = date.toLocaleDateString("en-CA");
    const todayStr = new Date().toLocaleDateString("en-CA");
    const sampleCost = costData[dateStr] || "$0";

    let costColor = "brand.500";
    if (dateStr < todayStr) costColor = "green.400";
    else if (dateStr > todayStr) costColor = "yellow.400";
    else costColor = "purple.500";

    return (
      <Text
        fontSize="sm"
        color={costColor}
        mt="6px"
        fontWeight="600"
        className="cost-text"
      >
        {sampleCost}
      </Text>
    );
  };

  return (
    <Box pt={{ base: "120px", md: "80px", xl: "80px" }} px={{ base: 4, md: 8 }}>
      <Card
        bg={bgCard}
        border="1px solid"
        borderColor={borderColor}
        borderRadius="2xl"
        p={4}
        boxShadow="xl"
        w="100%"
        h="calc(100vh - 150px)"
        display="flex"
        flexDirection="column"
        justifyContent="center"
        alignItems="center"
      >
        <Flex direction="column" align="center" justify="center" w="100%" h="100%">
          <Text fontSize="2xl" fontWeight="700" color={textColor} mb={4}>
            Cloud Cost Calendar
          </Text>

          <Box
            flex="1"
            w="100%"
            h="100%"
            display="flex"
            justifyContent="center"
            alignItems="center"
            sx={{
              ".react-calendar": {
                width: "100% !important",
                height: "100% !important",
                fontSize: "1.1rem",
                border: "none",
                background: "transparent",
                display: "flex",
                flexDirection: "column",
              },
              ".react-calendar__viewContainer": {
                flex: "1",
              },
              ".react-calendar__month-view__days": {
                height: "100%",
                display: "grid !important",
                gridTemplateColumns: "repeat(7, 1fr)",
                gridAutoRows: "1fr",
              },
              ".react-calendar__tile": {
                height: "9vh !important",
                borderRadius: "12px",
                transition: "all 0.2s ease",
                position: "relative",
                textAlign: "center",
                justifyContent: "center",
                alignItems: "center",
                display: "flex",
                flexDirection: "column",
              },
              ".react-calendar__tile:hover": {
                backgroundColor: "rgba(66,153,225,0.15)",
                transform: "scale(1.02)",
              },
              ".react-calendar__navigation": {
                marginBottom: "1rem",
              },
            }}
          >
            <Calendar
              onChange={setValue}
              value={value}
              tileContent={renderDayTile}
              prevLabel={<Icon as={MdChevronLeft} w="24px" h="24px" mt="4px" />}
              nextLabel={<Icon as={MdChevronRight} w="24px" h="24px" mt="4px" />}
              className="cloud-cost-calendar"
            />
          </Box>
        </Flex>
      </Card>
    </Box>
  );
}
