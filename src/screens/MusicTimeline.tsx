
import React, {
    useEffect,
    useRef,
    useState,
} from 'react';

import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import Slider from '@react-native-community/slider';

// Change this import only if your audio engine is in another folder.
import { nativeAudio } from '../utils/nativeAudio';

export default function MusicTimeline() {
    const [position, setPosition] = useState(0);
    const [duration, setDuration] = useState(1);

    const [dragPosition, setDragPosition] = useState(0);

    const isDragging = useRef(false);

    useEffect(() => {
        const unsubscribe = nativeAudio.subscribe((status) => {
            const newDuration = Math.max(
                1,
                status.durationMillis / 1000
            );

            setDuration(newDuration);

            // Do not move the slider while the user is dragging.
            if (!isDragging.current) {
                setPosition(
                    Math.min(
                        newDuration,
                        status.positionMillis / 1000
                    )
                );
            }
        });

        return unsubscribe;
    }, []);

    const handleSlidingStart = (value: number) => {
        isDragging.current = true;
        setDragPosition(value);
    };

    const handleValueChange = (value: number) => {
        // Only update the visual slider.
        // Do not seek the real audio here.
        setDragPosition(value);
    };

    const handleSlidingComplete = (value: number) => {
        const safeValue = Math.max(
            0,
            Math.min(duration, value)
        );

        setPosition(safeValue);
        setDragPosition(safeValue);

        // Seek the actual audio only once.
        nativeAudio.seekTo(
            (safeValue / duration) * 100
        );

        isDragging.current = false;
    };

    const formatTime = (seconds: number) => {
        const safeSeconds = Math.floor(
            Math.max(0, seconds)
        );

        const minutes = Math.floor(safeSeconds / 60);

        const remainingSeconds = safeSeconds % 60;

        return `${minutes}:${String(
            remainingSeconds
        ).padStart(2, '0')}`;
    };

    return (
        <View style={styles.container}>
            <Slider
                style={styles.slider}

                minimumValue={0}
                maximumValue={duration}

                value={
                    isDragging.current
                        ? dragPosition
                        : position
                }

                minimumTrackTintColor="#23AAE1"
                maximumTrackTintColor="#44444D"
                thumbTintColor="#23AAE1"

                onSlidingStart={handleSlidingStart}

                onValueChange={handleValueChange}

                onSlidingComplete={handleSlidingComplete}
            />

            <View style={styles.timeContainer}>
                <Text style={styles.timeText}>
                    {formatTime(
                        isDragging.current
                            ? dragPosition
                            : position
                    )}
                </Text>

                <Text style={styles.timeText}>
                    {formatTime(duration)}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingHorizontal: 4,
    },

    slider: {
        width: '100%',
        height: 40,
    },

    timeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: -4,
    },

    timeText: {
        color: '#A1A1AA',
        fontSize: 12,
    },
});
