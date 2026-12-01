cmake_minimum_required(VERSION 3.20)
project(RncsJoltProbe LANGUAGES CXX)

set(JOLT_SOURCE_DIR "" CACHE PATH "Clean Jolt Physics v5.3.0 source checkout")
find_package(Git REQUIRED)
execute_process(
  COMMAND "${GIT_EXECUTABLE}" -C "${JOLT_SOURCE_DIR}" rev-parse HEAD
  RESULT_VARIABLE revision_status
  OUTPUT_VARIABLE jolt_commit
  OUTPUT_STRIP_TRAILING_WHITESPACE
  ERROR_QUIET
)
if(NOT revision_status EQUAL 0 OR NOT jolt_commit STREQUAL "0373ec0dd762e4bc2f6acdb08371ee84fa23c6db")
  message(FATAL_ERROR "JOLT_SOURCE_DIR must point to Jolt Physics v5.3.0 (0373ec0dd762e4bc2f6acdb08371ee84fa23c6db)")
endif()
execute_process(
  COMMAND "${GIT_EXECUTABLE}" -C "${JOLT_SOURCE_DIR}" status --porcelain --untracked-files=all -- Build Jolt
  RESULT_VARIABLE status_exit
  OUTPUT_VARIABLE source_changes
  OUTPUT_STRIP_TRAILING_WHITESPACE
)
if(NOT status_exit EQUAL 0 OR NOT source_changes STREQUAL "")
  message(FATAL_ERROR "Jolt Build and Jolt source directories must be clean")
endif()

set(CROSS_PLATFORM_DETERMINISTIC ON CACHE BOOL "Build Jolt deterministically" FORCE)
set(GENERATE_DEBUG_SYMBOLS OFF CACHE BOOL "Omit debug symbols" FORCE)
set(INTERPROCEDURAL_OPTIMIZATION OFF CACHE BOOL "Omit LTO for the probe" FORCE)
set(DEBUG_RENDERER_IN_DEBUG_AND_RELEASE OFF CACHE BOOL "Disable the graphics debugger" FORCE)
set(PROFILER_IN_DEBUG_AND_RELEASE OFF CACHE BOOL "Disable the profiler" FORCE)
add_subdirectory("${JOLT_SOURCE_DIR}/Build" "${CMAKE_CURRENT_BINARY_DIR}/jolt")

add_executable(rncs_jolt_probe jolt-probe.cpp)
target_compile_features(rncs_jolt_probe PRIVATE cxx_std_17)
target_compile_definitions(rncs_jolt_probe PRIVATE RNCS_JOLT_COMMIT="${jolt_commit}")
target_link_libraries(rncs_jolt_probe PRIVATE Jolt)
