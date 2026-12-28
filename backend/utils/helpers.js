const calculateHours = (startTime, endTime) => {

    const [startHour, startMin] =
        startTime.split(":").map(Number);

    const [endHour, endMin] =
        endTime.split(":").map(Number);

    const start = startHour * 60 + startMin;

    const end = endHour * 60 + endMin;

    if (end <= start) {
        throw new Error(
            "End time must be greater than start time"
        );
    }

    const difference = end - start;

    return Number((difference / 60).toFixed(2));
};

module.exports = { calculateHours };